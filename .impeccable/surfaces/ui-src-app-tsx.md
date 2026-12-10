---
version: 1
slug: "ui-src-app-tsx"
primary_target: "ui/src/App.tsx"
related_targets: ["ui/src/components/DeviceTable.tsx"]
---

# Main window (device table)

Scope: the single SelfishNetwork window. Mode: Operate.
Audience: home users and tinkerers, equally. Job: find the device using the network, then cut or throttle it in one click.
Constraints (user-confirmed): single device table with inline per-row controls; light and dark themes with toggle; GitHub Star and Ko-fi in the title bar; live per-device traffic graph.

## Direction contract

THESIS: A network control panel with the calm of a 1960s German hi-fi front panel. Refuses the category default of a dark dashboard with neon accents and badge soup; everything is a quiet legend until a device needs you.

OWN-WORLD: Warm aluminium grey (#f3f2ee ground, #e3e1db chrome band) or anodised black (#1b1b1a / #121211); ink black; one signal orange (#e2570f / #f06a1f) for the primary action, the intercept switch and the newest meter bar; green only for "limited" and updates; cut is inverted ink (black chip in light, bone chip in dark). Archivo for UI, Geist Mono for addresses and rates. Lowercase legends throughout. 5px radii, hairline rules, no shadows on the surface.

STORY: The visitor sees every device, its name first and address beneath; sees who is busy from the rates and the meter; flips a switch to intercept, presses cut or enters a kbps limit and applies.

FIRST VIEWPORT: 38px chrome band (star + ko-fi left, name centred, update + window controls right); toolbar with orange "scan network", connection lamp, interface / this machine / gateway / devices legends, theme toggle right; then the full-width table, whose first header cell is the intercept-all switch: switch, device, down, up, last minute meter, status, limit controls.

FORM: Hi-fi faceplate, candidate 7 of 7 on the ordered list. seed:53b90d8a3d858369
Signature: traffic as a 60-bar level meter, drawn in signal orange, older bars translucent, the newest bar at full strength.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
