//! A/B benchmark harness for ARP-sweep discovery configurations.
//!
//! Runs each named [`SweepOpts`] combination several times and reports how long
//! each sweep took and how many LAN devices it found. Device presence (and
//! especially power-save Wi-Fi devices) varies over the minutes a benchmark
//! runs, so two things guard against bias:
//!   * configs are run **round-robin** (one repeat of each per round, order
//!     rotated per round), spreading every config across the whole run window;
//!   * coverage is reported against a **ground-truth union** of every device
//!     seen by any sweep, so "found 9/11" means the same thing for every config.

use crate::net::scan::{self, SweepOpts};
use crate::net::NetCtx;
use anyhow::Result;
use std::collections::HashSet;
use std::net::Ipv4Addr;
use std::time::{Duration, Instant};

#[derive(clap::Args, Debug)]
pub struct BenchArgs {
    /// Network interface to use (default: the one with the default route).
    #[arg(short, long)]
    pub interface: Option<String>,

    /// Listening budget per sweep, in seconds.
    #[arg(short, long, default_value_t = 6.0)]
    pub window: f64,

    /// Repeats per configuration.
    #[arg(short, long, default_value_t = 4)]
    pub repeats: usize,

    /// Idle time between sweeps, in seconds (lets caches cool a little).
    #[arg(long, default_value_t = 2.0)]
    pub cooldown: f64,

    /// Only run these configs (comma-separated names); default: all.
    #[arg(long)]
    pub only: Option<String>,
}

fn configs() -> Vec<(&'static str, SweepOpts)> {
    let rx = |continuous_rx, incremental_harvest, adaptive_window, spread_rounds| SweepOpts {
        continuous_rx,
        incremental_harvest,
        adaptive_window,
        spread_rounds,
    };
    vec![
        ("baseline", rx(false, false, false, false)),
        ("1_rx", rx(true, false, false, false)),
        ("2_harvest", rx(false, true, false, false)),
        ("3_adaptive", rx(false, false, true, false)),
        ("4_spread", rx(false, false, false, true)),
        ("1+2", rx(true, true, false, false)),
        ("1+3", rx(true, false, true, false)),
        ("1+4", rx(true, false, false, true)),
        ("2+3", rx(false, true, true, false)),
        ("1+2+3", rx(true, true, true, false)),
        ("1+2+4", rx(true, true, false, true)),
        ("1+2+3+4(all)", rx(true, true, true, true)),
    ]
}

struct Run {
    elapsed: Duration,
    found: HashSet<Ipv4Addr>,
}

pub fn run(args: BenchArgs) -> Result<()> {
    let ctx = NetCtx::resolve(args.interface.as_deref())?;
    let window = Duration::from_secs_f64(args.window);
    let cooldown = Duration::from_secs_f64(args.cooldown);

    let mut configs = configs();
    if let Some(only) = &args.only {
        let keep: HashSet<&str> = only.split(',').map(str::trim).collect();
        configs.retain(|(name, _)| keep.contains(name));
    }

    eprintln!(
        "iface {} | self {} | {} candidate hosts | window {:?} | {} repeats | {} configs\n",
        ctx.iface.name,
        ctx.our_ip,
        ctx.subnet_hosts().len(),
        window,
        args.repeats,
        configs.len(),
    );

    // config index -> its runs
    let mut results: Vec<Vec<Run>> = (0..configs.len()).map(|_| Vec::new()).collect();
    let mut ground: HashSet<Ipv4Addr> = HashSet::new();

    for rep in 0..args.repeats {
        // Rotate order each round so no config is systematically last.
        let order: Vec<usize> = (0..configs.len())
            .map(|i| (i + rep) % configs.len())
            .collect();
        for &ci in &order {
            let (name, opts) = configs[ci];
            let mut found = HashSet::new();
            let t0 = Instant::now();
            scan::arp_sweep(&ctx, window, opts, |ip, _mac| {
                found.insert(ip);
            })?;
            let elapsed = t0.elapsed();
            ground.extend(found.iter().copied());
            eprintln!(
                "  rep {}/{}  {:<14} {:>6.2}s  {:>2} devices",
                rep + 1,
                args.repeats,
                name,
                elapsed.as_secs_f64(),
                found.len(),
            );
            results[ci].push(Run { elapsed, found });
            std::thread::sleep(cooldown);
        }
    }

    let gtotal = ground.len().max(1);
    println!("\n==================== RESULTS ====================");
    println!("ground truth: {} distinct devices seen across all sweeps\n", ground.len());
    println!(
        "{:<14} {:>8} {:>8} {:>8} {:>9} {:>9}",
        "config", "time_avg", "time_min", "time_max", "dev_avg", "coverage"
    );
    println!("{}", "-".repeat(62));

    // Keep a copy for best-pick, sorted by (coverage desc, time asc).
    let mut summary: Vec<(String, f64, f64, f64, f64, f64)> = Vec::new();
    for (ci, (name, _)) in configs.iter().enumerate() {
        let runs = &results[ci];
        if runs.is_empty() {
            continue;
        }
        let times: Vec<f64> = runs.iter().map(|r| r.elapsed.as_secs_f64()).collect();
        let tavg = times.iter().sum::<f64>() / times.len() as f64;
        let tmin = times.iter().cloned().fold(f64::INFINITY, f64::min);
        let tmax = times.iter().cloned().fold(0.0, f64::max);
        let davg = runs.iter().map(|r| r.found.len()).sum::<usize>() as f64 / runs.len() as f64;
        // Coverage: average per-run fraction of ground truth found.
        let cov = runs
            .iter()
            .map(|r| r.found.len() as f64 / gtotal as f64)
            .sum::<f64>()
            / runs.len() as f64;
        println!(
            "{:<14} {:>7.2}s {:>7.2}s {:>7.2}s {:>9.1} {:>8.0}%",
            name,
            tavg,
            tmin,
            tmax,
            davg,
            cov * 100.0,
        );
        summary.push((name.to_string(), tavg, tmin, tmax, davg, cov));
    }

    // Rank: highest coverage first, ties broken by lowest average time.
    summary.sort_by(|a, b| {
        b.5.partial_cmp(&a.5)
            .unwrap()
            .then(a.1.partial_cmp(&b.1).unwrap())
    });
    println!("\n---- ranked (coverage desc, then time asc) ----");
    for (i, s) in summary.iter().enumerate() {
        println!(
            "{:>2}. {:<14} coverage {:>4.0}%  avg {:>5.2}s  ({:.1} devices)",
            i + 1,
            s.0,
            s.5 * 100.0,
            s.1,
            s.4,
        );
    }
    if let Some(best) = summary.first() {
        println!(
            "\nbest: {} — {:.0}% coverage at {:.2}s avg",
            best.0,
            best.5 * 100.0,
            best.1
        );
    }
    Ok(())
}
