# SelfishNetwork

[![Latest release](https://img.shields.io/github/v/release/Snipyer/selfishnetwork)](https://github.com/Snipyer/selfishnetwork/releases)
![Platforms](https://img.shields.io/badge/platforms-Linux%20%7C%20Windows-blue)
[![Downloads](https://img.shields.io/github/downloads/Snipyer/selfishnetwork/total)](https://github.com/Snipyer/selfishnetwork/releases)

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/S8J22B5N6K)

See every device on your local network and take control of it — **cut** a
device off the internet entirely, or **throttle** it to a bandwidth limit you
choose. All from a simple desktop app, no command line required. Runs on
**Linux** and **Windows**.

![SelfishNetwork device table](docs/screenshot.webp)

## What it does

- **Discover devices.** Scans your network and lists everything connected —
  phones, laptops, TVs, consoles — with live upload/download graphs.
- **Cut.** Flip a switch to drop a device off the internet. Flip it back to
  restore access.
- **Throttle.** Cap a device's bandwidth to a limit you set, so one device
  can't hog the connection.
- **Live stats.** Watch per-device bandwidth in real time.

It works by sitting in the middle of your network's traffic (ARP interception),
so you don't need to log into your router or change any router settings.

> ⚠️ **Use it on networks you own or are allowed to manage.** Cutting or
> throttling other people's devices without permission may be against the law
> where you live and against your network's rules. You're responsible for how
> you use it.

## Install

Grab the latest build for your platform from the
[**Releases**](https://github.com/Snipyer/selfishnetwork/releases) page.

### Linux: AppImage (portable, no install)

Download `SelfishNetwork-<version>.AppImage`, make it executable, and run
it:

```bash
chmod +x SelfishNetwork-*.AppImage
./SelfishNetwork-*.AppImage
```

On first launch it asks for your password once (a graphical prompt) so it can
grant itself the network permissions it needs. That's it.

### Linux: Debian / Ubuntu (.deb)

Download `SelfishNetwork-<version>.deb` and install it:

```bash
sudo dpkg -i SelfishNetwork-*.deb
```

Then launch **SelfishNetwork** from your applications menu.

### Windows

1. Install [Npcap](https://npcap.com/#download) with **"Install Npcap in
   WinPcap API-compatible Mode"** checked. Without it the app can't start
   (`packet.dll was not found`).
2. Download `SelfishNetwork-<version>-setup.exe` and run it.
3. Launch **SelfishNetwork** from the Start Menu.

> ⚠️ **Windows Defender may flag the app.** It's a false positive: the app
> isn't code-signed yet, and ARP interception looks like attack behavior to
> antivirus heuristics, so you may see a detection such as
> `Trojan:Win32/Bearfoos.A!ml`. To allow it, open **Windows Security → Virus &
> threat protection → Protection history**, select the detection and choose
> **Allow**. If SmartScreen warns on first run, choose **More info → Run
> anyway**.

## Using it

1. Open the app. It automatically finds your network and starts listing
   devices — give it a few seconds to discover everything.
2. Each device shows its name/address and live bandwidth.
3. Use the **cut** switch to drop a device offline, or set a **throttle** limit
   to cap its speed.
4. Turn controls off to restore normal access. Everything is also restored
   automatically when you close the app.

## Status

Fully working on Linux and Windows: device discovery, cut, throttle, and live
bandwidth stats all work, and your network is cleanly restored when you release
a device or exit.

## Contributing

Building from source, architecture, and project layout are covered in
[`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md).
