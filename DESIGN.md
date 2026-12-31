---
name: Xpenzee
description: Pink banknote engraving and statement typography for tracking spending in INR.
colors:
  ground: "#f7f7f9"
  surface: "#fff"
  ink: "#18181c"
  muted: "#656570"
  line: "#e6e5ea"
  subtle: "#f3f3f6"
  button: "#19191e"
  on-button: "#fff"
  pink: "#f65396"
  paper: "#ffb6d2"
  danger: "#b52738"
  focus: "#b82d66"
  dark-ground: "#121215"
  dark-surface: "#1c1c21"
  dark-ink: "#f8f7fa"
  dark-muted: "#b7b5c0"
  dark-line: "#35343b"
  dark-subtle: "#2b2b31"
  dark-button: "#faf9fc"
  dark-on-button: "#151419"
  dark-pink: "#ff80b5"
  dark-danger: "#ff949e"
  dark-focus: "#ff93c0"
  paper-ink: "#21151c"
  engraving: "#ef5896"
  delete: "#b72338"
  delete-hover: "#931a2b"
  ring-rose: "#ff79ae"
  ring-lilac: "#b19afb"
  ring-apricot: "#ffb162"
  ring-teal: "#6ccbc1"
  ring-blue: "#8aafff"
  ring-citron: "#d7d766"
typography:
  display:
    fontFamily: "DM Sans Variable, Segoe UI, sans-serif"
    fontSize: "clamp(38px, 3.7vw, 54px)"
    fontWeight: 680
    lineHeight: 1.1
    letterSpacing: "-.04em"
  headline:
    fontFamily: "DM Sans Variable, Segoe UI, sans-serif"
    fontSize: "clamp(28px, 2.55vw, 36px)"
    fontWeight: 680
    lineHeight: 1.22
    letterSpacing: "-.04em"
  title:
    fontFamily: "DM Sans Variable, Segoe UI, sans-serif"
    fontSize: "19px"
    fontWeight: 680
    lineHeight: 1.22
    letterSpacing: "-.028em"
  body:
    fontFamily: "DM Sans Variable, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 480
    lineHeight: 1.55
  label:
    fontFamily: "DM Sans Variable, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 600
  action:
    fontFamily: "DM Sans Variable, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 640
  amount:
    fontFamily: "DM Sans Variable, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 650
rounded:
  segment: "7px"
  icon: "9px"
  control: "10px"
  menu: "12px"
  panel: "16px"
spacing:
  row: "9px"
  actions: "12px"
  form: "20px"
  pad: "26px"
  pad-compact: "22px"
  pad-mobile: "18px"
  pad-small: "15px"
components:
  button-primary:
    backgroundColor: "{colors.button}"
    textColor: "{colors.on-button}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "10px 17px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "10px 17px"
  button-secondary-hover:
    backgroundColor: "{colors.subtle}"
  button-danger:
    backgroundColor: "{colors.delete}"
    textColor: "#fff"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "10px 17px"
  button-danger-hover:
    backgroundColor: "{colors.delete-hover}"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "46px"
    padding: "0 13px"
  navigation:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
  navigation-active:
    textColor: "{colors.ink}"
  interval:
    backgroundColor: "{colors.subtle}"
    rounded: "{rounded.icon}"
    padding: "3px"
  interval-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.segment}"
    padding: "5px 13px"
  comparison:
    backgroundColor: "#ffffff80"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.segment}"
    padding: "4px 9px 4px 6px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.pad}"
  total:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.panel}"
    padding: "27px 29px"
  budget-strip:
    backgroundColor: "{colors.line}"
    height: "18px"
    rounded: "3px"
---

# Design System: Xpenzee

## Overview

**Creative North Star: "The monthly statement"**

Xpenzee borrows the fine curves of an engraved banknote and the aligned amounts of a printed statement. Pink paper marks the total and carries the brand into account access.

Neutral panels keep labels, category names and rupee amounts legible in both themes. Short transitions show what changed when a person selects another period.

**Key Characteristics:**

- Dark lettering on pink paper with engraved curves
- Tabular amounts in tables and legends
- Measured budget strips with an explicit balance

## Colors

Ink and the button pair carry text and actions. Pink marks the active route, spending trend and category progress. The ring uses six colors in descending spending order. Danger marks errors and exceeded limits. The delete button uses its own red fill.

Ground frames the panels. Line separates rows, subtle marks hover and muted carries supporting text. Dark mode swaps the corresponding roles with their `dark-` values.

**The Paper Rule.** Keep the paper, its lettering and its engraving together when switching themes.

## Typography

DM Sans Variable runs from compact labels to the large total. Use tighter tracking on headings and totals. Format rupees with Indian grouping and up to two decimal places.

**The Amount Rule.** Right-align amounts in ledger columns and use tabular figures in both the ledger and the category legend.

## Layout

Center the workspace at 91% width up to 1220px. Use the panel inset for ledger edges. At 1210px and below, widen to 93% and reduce the inset. At 1000px the charts take full rows. At 780px navigation moves below the brand and the ledger places category and date under the entry. At 630px panels stack and ledger actions sit below the amount. At 400px reduce outer margins to 12px.

## Elevation & Depth

A thin border separates panels from the ground. Reserve shadows for the open account menu and selected interval. A translucent backdrop dims the page behind a dialog.

## Shapes

Panels and dialogs share the largest corners. Buttons and fields share a smaller radius. Circular swatches match the ring. The monthly meter uses 50 flat segments while category meters have rounded ends.

## Components

- **Actions** use solid ink for the primary task, a bordered surface for secondary actions and red for deletion. Disabled buttons fade to 55% opacity.
- **Fields** keep labels above the control. The amount field is taller (62px). Keyboard focus uses a 3px outline with a 3px offset.
- **Navigation** pairs icons with names and underlines the active route in pink.
- **Totals** place the engraving behind the amount and pair the change arrow with a percentage. Without a prior total, show the expense count.
- **Budgets** cap the strip at its available width and preserve the actual percentage below it.
- **Charts** reveal the trend over 520ms when the period changes. Hovering or focusing a legend link highlights its sector. Disable animations and transitions for reduced motion.

## Do's and Don'ts

- Do show how much is left or over budget in words beside the amount.
- Do keep the category name and amount visible alongside its swatch.
- Don't truncate amounts to fit a narrow panel.
- Don't turn a percentage above 100% into 100% when the strip fills.
