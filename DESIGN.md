---
name: SelfishNetwork
description: Faceplate. A LAN control panel with the calm of a 1960s German hi-fi front panel.
colors:
  aluminium: "#f3f2ee"
  aluminium-band: "#e3e1db"
  aluminium-rule: "#e3e1db"
  aluminium-rule-strong: "#cdcac2"
  aluminium-hover: "#eae8e2"
  field-light: "#fbfaf8"
  ink: "#1f1e1c"
  ink-secondary: "#67655f"
  ink-tertiary: "#9c9a93"
  signal-orange: "#e2570f"
  signal-orange-deep: "#cf4e0a"
  signal-orange-wash: "#f8e2d3"
  signal-orange-ink: "#9f3d07"
  limit-green: "#3d6b2c"
  limit-green-wash: "#dfe8d8"
  lamp-green: "#4f8a3a"
  anodised: "#1b1b1a"
  anodised-band: "#121211"
  anodised-rule: "#2a2a28"
  anodised-rule-strong: "#3b3b38"
  anodised-hover: "#242422"
  field-dark: "#151514"
  bone: "#ecebe6"
  bone-secondary: "#a3a19a"
  bone-tertiary: "#6f6d67"
  signal-orange-lit: "#f06a1f"
  signal-orange-wash-dark: "#3a2316"
  signal-orange-ink-dark: "#ff9b5e"
  limit-green-dark: "#9fd284"
  limit-green-wash-dark: "#233021"
typography:
  ui:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  device-name:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 500
    lineHeight: 1.4
  legend:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
  data:
    fontFamily: "Fragment Mono, ui-monospace, monospace"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.4
  address:
    fontFamily: "Fragment Mono, ui-monospace, monospace"
    fontSize: "11.5px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  chip: "4px"
  control: "5px"
  input: "3px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.signal-orange}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    height: "32px"
    padding: "0 13px"
  button-primary-hover:
    backgroundColor: "{colors.signal-orange-deep}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "32px"
    padding: "0 13px"
  button-row:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "28px"
    padding: "0 10px"
  button-cut-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.aluminium}"
    rounded: "{rounded.control}"
    height: "28px"
  input-limit:
    backgroundColor: "{colors.field-light}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.input}"
    height: "28px"
    width: "74px"
  chip-intercepted:
    backgroundColor: "{colors.signal-orange-wash}"
    textColor: "{colors.signal-orange-ink}"
    rounded: "{rounded.chip}"
    height: "22px"
  chip-limited:
    backgroundColor: "{colors.limit-green-wash}"
    textColor: "{colors.limit-green}"
    rounded: "{rounded.chip}"
    height: "22px"
  chip-cut:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.aluminium}"
    rounded: "{rounded.chip}"
    height: "22px"
  switch-intercept:
    backgroundColor: "{colors.signal-orange}"
    rounded: "{rounded.chip}"
    width: "30px"
    height: "18px"
---

# Design System: SelfishNetwork

## Overview

Faceplate. The window reads like the front of a 1960s German hi-fi: warm aluminium grey (or anodised black), black ink, and one orange signal that lights only where something is live. Legends are lowercase and quiet. Nothing on screen competes with the device list, and the one thing that moves is the traffic meter.

It is a working screen (Operate mode). The world contributes type, palette, density and one signature move; layout, navigation and controls stay standard: a title bar, a toolbar, a sortable table, switches, buttons and text inputs.

Light and dark are both first-class. The toggle lives in the toolbar; `html.dark` switches every token.

## Colors

Restrained: tinted neutrals plus one accent, with every colour doing a job.

### Primary
- **Signal orange** (`#e2570f`, lit `#f06a1f` on dark): the primary action (scan network), the intercept switch when on, the intercepted dot, the traffic meter, the offline lamp and focus rings. Nowhere else.

### Secondary
- **Limit green** (`#3d6b2c` on `#dfe8d8`; `#9fd284` on `#233021` dark): the "limited" status and the update notice. The connection lamp uses `#4f8a3a`.

### Neutral
- **Aluminium** `#f3f2ee` ground, `#e3e1db` chrome band and rules, `#cdcac2` strong rules and control borders, `#fbfaf8` input fields.
- **Anodised** `#1b1b1a` ground, `#121211` chrome band, `#2a2a28` / `#3b3b38` rules, `#151514` fields.
- **Ink** `#1f1e1c` / `#67655f` / `#9c9a93` (bone `#ecebe6` / `#a3a19a` / `#6f6d67` on dark) for primary, secondary and tertiary text.

### Named Rules
- **One lamp.** Orange marks what is live or what you should press next. A second accent colour never joins it.
- **Cut is the one red.** A cut-off device's whole row takes a faint red tint (`#d9372b` at 9% over the ground, `#ff5a4e` at 11% on dark; a little stronger on hover) so it stands out in the list. Its chip and restore button stay inverted ink (bone on dark): switched off, not an error. Red appears nowhere else.

## Typography

Archivo for all UI; Fragment Mono for IP and MAC addresses, rates and limit inputs. Both self-hosted from `ui/src/assets/fonts/`. Tabular numerals throughout.

### Hierarchy
- Device name: Archivo 13.5px / 500.
- Body and controls: Archivo 13px / 400–500.
- Legends (column heads, toolbar labels, status chips, buttons): Archivo 12px, lowercase.
- Rates: Fragment Mono 12.5px. Addresses: Fragment Mono 11.5px, IP in secondary ink, MAC in tertiary.

### Named Rules
- **Lowercase legends.** Every label the app owns is lowercase, as printed on the panel. User content (device names) and prose (alerts, empty state body) keep their own case.

## Layout

One window, three bands: a 38px chrome band (GitHub and Ko-fi links left, name centred, update notice and window controls right), a toolbar (scan, connection lamp, interface / this machine / gateway / devices legends, then the theme toggle on the right), and the full-width device table with 24px side gutters. Table columns: switch 52px, device 128px (the IP, mono, sorts numerically), mac (flex: name with rename, MAC beneath in tertiary mono; sorts by name), down and up 96px each, traffic 160px, status 140px, controls 264px; the table holds a 1120px minimum and scrolls horizontally below that.

## Elevation & Depth

Flat. Depth comes from hairline rules and the chrome band's slightly darker tone, never shadows. The only shadow on the main surface is the switch knob's 1px drop. Floating layers (tooltips, toasts, the support nudge) keep a soft offset shadow.

## Shapes

Small, machined radii: 5px for buttons and window controls, 4px for chips and the switch track, 3px for inputs. No pills.

## Components

### Buttons
Primary (scan network): signal orange fill, white text. Secondary: transparent with a strong-rule border, hover tints to the hover neutral. Row buttons are 28px tall. Cut/restore and the limit actions are 28px square icon buttons. Cut off is a ban icon on the secondary style; restore is a counter-clockwise arrow on inverted ink. The limit actions with a tooltip and aria-label: apply limit is a check in an outlined orange square (orange wash, orange border and icon, filling solid orange on hover), shown only while the inputs differ from the saved limit; remove limit is a cross on the outlined secondary style, shown when a limit is set. All four row icon buttons share one footprint: 28px square, 1px border, 15px icon.

### Hover and press
Rows tint on hover, so controls never reuse the row tint: secondary buttons and the theme toggle take a deeper fill (`#dedbd3` / `#31312e` dark) and a darker edge; primary buttons deepen to `#b8440a` (lighten to `#ff8a4a` on dark); the inverted restore button lifts toward its extreme (`#3d3c38` light, white on dark);  switches darken their track. Every button, switch and the theme toggle drops 1px while pressed.

### Tooltips
Every icon-only or state control names its action in a tooltip that follows the theme: the intercept switches ("intercept" / "release", "intercept all" / "release all" in the header), cut off / restore, rename, apply limit, remove limit, and the theme toggle ("light mode" / "dark mode").

### Title-bar links
GitHub and Ko-fi sit at the left of the chrome band as bare 26px icons. On hover or keyboard focus the button takes the chrome hover fill and its label slides out beside the icon ("star us on github", "support the dev", lowercase): the label column grows from 0 to its width over 260ms with an exponential ease-out and the text fades in just after. No tooltip. The visible label is hidden from assistive tech; each button's aria-label carries the name. Reduced motion shows the label without the slide.

### Support nudge
The GitHub-star and Ko-fi prompts share one floating strip, bottom-centre, up to 46rem wide: the title bar's chrome tone (`#e3e1db` / `#121211`), 1px border, 7px radius, and the one surface shadow in the app (it floats over the table). Left to right: a 34px icon tile on the ground colour (GitHub mark in ink; Ko-fi cup, inverted on dark), title and body, then the actions with the primary last: "no thanks" as plain text (underlines on hover), "remind me later" as a secondary button sitting on the ground colour (so its deeper hover fill reads against the strip), and the call to action in signal orange. It rises 10px and fades in over 280ms; reduced motion shows it still. Below 760px the actions wrap under the message.

### Chips
Status chips, 22px, 4px radius, lowercase: intercepted (orange wash plus a 6px orange dot), limited (green wash), cut off (ink, with a ban icon), this machine / gateway (neutral). "Not intercepted" is plain tertiary text, no chip.

### Inputs / Fields
Limit inputs are 74px, mono, right-aligned, with a leading arrow (down or up) and a shared "kbps" unit after the pair. They take digits only; Enter applies. Disabled until the device is intercepted.

### Switch
The intercept control is a 30×18 switch with a squared 4px track, orange when on. The same switch heads the first column as intercept all / release all: on when every device is intercepted, half-lit with the knob centred when only some are (`aria-checked="mixed"`), off when none. Clicking it releases all if any device is intercepted, otherwise intercepts all.

### Meter (signature)
"Last minute" traffic is a 60-bar level meter, 120×26, in signal orange: older bars at 50% opacity (70% on dark, where lower reads muddy), the newest bar at full strength. A device with no traffic shows a flat dim baseline. Hovering an intercepted device's meter shows the downloaded and uploaded totals since it was intercepted.

## Do's and Don'ts

- Do keep orange for what is live or the next action. Don't use it for decoration, headings or hover states.
- Do keep the layout and controls standard. Don't let the hi-fi theme turn into knobs, dials or fake brushed metal.
- Don't add shadows to rows, the toolbar or the table.
- Don't add a second display face. Archivo does everything except data.
