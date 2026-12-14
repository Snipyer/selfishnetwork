# Windows port

SelfishNetwork runs on Windows with the same features as Linux: device
discovery, cut, throttle and live bandwidth stats. This doc covers how the
Windows side differs from Linux under the hood.

## Layout

Everything OS-specific in the core lives in `core/src/platform/`:

- `mod.rs` — the contract both backends satisfy.
- `linux.rs` — the Linux backend.
- `windows.rs` — the Windows backend (IP Helper API).

The rest is shared: packet capture and injection run on `pnet` (via Npcap on
Windows), and the data plane (`engine.rs`), discovery sweeps (`net/scan.rs`),
subnet math, the WebSocket protocol and the Tauri UI are OS-agnostic.

## How the Windows backend works

- **Default route.** `GetBestRoute` to `0.0.0.0` gives the gateway and its
  interface index, which is mapped to the pnet interface name
  (`\Device\NPF_{GUID}`). If the index doesn't line up, it falls back to the
  interface whose subnet contains the gateway.
- **Discovery.** Hosts are resolved through the OS with `SendARP`, fanned out
  across a thread pool so a full /24 sweep takes a few seconds. The OS ARP
  cache (`GetIpNetTable`) seeds the device list.
- **Forwarding guard.** A no-op. On Linux the core turns off kernel IP
  forwarding and ICMP redirects for the duration of a session; on Windows those
  settings live in the registry and need a reboot, and the client defaults
  (forwarding off) are already what the core needs.

## Npcap

Raw layer-2 send and receive needs [Npcap](https://npcap.com/#download)
installed on the machine, in **WinPcap API-compatible mode**.
`selfishnet-core.exe` load-time-links `Packet.dll`/`wpcap.dll`, so without it
the core won't start (`packet.dll was not found`). The installer doesn't bundle
Npcap yet, so it's a manual install step.

## Packaging

The NSIS installer cross-compiles from Linux (`cargo-xwin` + `makensis`) and
bundles the core daemon; see [DEVELOPMENT.md](DEVELOPMENT.md#build-windows).
CI builds it in `.github/workflows/build.yml`. The core `.exe` is supplied as a
resource through `ui/src-tauri/resources.windows.json` (Linux uses
`resources.linux.json`).

Not done yet:

- **Code-signing.** Builds are unsigned, so Windows Defender and SmartScreen
  may flag them (see the README). The fix is an Authenticode certificate (EV
  ideally) and submitting the binary to Microsoft's
  [false-positive portal](https://www.microsoft.com/en-us/wdsi/filesubmission).
- **Bundling Npcap** in the installer.
