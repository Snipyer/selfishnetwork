# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(Rendered in a Tauri v2 desktop webview on Linux and Windows, with a custom frameless title bar.)

## Users

Two audiences, weighted equally: home users and gamers keeping a busy household network in check (a device hogging bandwidth, a TV streaming nonstop), and tinkerers who know what IPs and MACs are and like seeing raw detail without a terminal. The screen must read at a glance for the first group and keep the technical detail visible for the second.

## Product Purpose

SelfishNetwork shows every device on the user's local network and lets them take control of it: cut a device off the internet, or throttle it to a bandwidth limit they choose, with live per-device bandwidth. Success is finding the device that's misbehaving and reining it in within seconds, without touching the router.

## Positioning

It works by sitting in the middle of the LAN's traffic (ARP interception), so no router login or router settings are needed. Free, open source, desktop app, no command line.

## Operating Context

One window, one screen. Typical session: open app, scan, glance at who is using bandwidth, intercept one or more devices, cut or throttle, leave it running in the background. Devices can join mid-session (toast notification). The core daemon may be unreachable (alert, auto-retry).

## Capabilities and Constraints

- Scan subnet; list devices by IP, MAC, hostname/vendor, user nickname (editable).
- Per device: intercept/release, cut/uncut (requires intercept), throttle down/up in kbps (requires intercept), unlimit.
- Intercept all / release all.
- Live down/up byte rate, rolling ~60s throughput history graph, totals since intercepted.
- Sortable columns. Roles: this machine, gateway, host (only hosts are controllable).
- Update-available notice; support prompt banner (GitHub star / Ko-fi).
- Windows: device control works over wired Ethernet only.
- Legal caveat: for networks the user owns or may manage.

## Brand Commitments

- Name: SelfishNetwork. App icon in `ui/src/assets/app-icon.png`.
- Confirmed by the user (2026-12-10): keep a single device table with inline per-row controls; keep light and dark themes with a toggle; keep GitHub Star and Ko-fi buttons in the title bar; keep the live per-device traffic graph.
- The user wants it simplistic, but refined and high quality.

## Evidence on Hand

Current UI screenshot `docs/screenshot.webp`. No testimonials, user counts or benchmarks to cite; do not invent any.

## Product Principles

1. One glance tells you who is using the network and what state each device is in.
2. Control is inline and immediate: never more than one click from cut or throttle.
3. Technical detail stays visible but quiet; plain language leads.
4. Nothing on screen that does not serve finding or controlling a device.
