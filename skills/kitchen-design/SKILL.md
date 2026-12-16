---
name: kitchen-design
description: >
  Turn kitchen measurements, a text description or a photo of a hand-drawn sketch into a real
  cabinet layout: a 2D plan image plus an interactive 3D link, no account needed for the first
  draft. Use when the user wants to design, lay out, plan or remodel a kitchen, place cabinets,
  sink, range or fridge, try an L-, U- or single-wall layout or an island, or asks "what would
  fit in my kitchen?". Powered by CabinetX.
---

# Kitchen design with CabinetX

You collect the measurements; CabinetX's layout engine places the cabinets. Never draw, guess or
calculate the cabinet layout yourself.

## 1. Get the measurements

Required: the kitchen shape and the length of each wall. Ask for anything required that is missing,
in one short message, in the user's language. Useful but optional: ceiling height, windows, doors,
and where the sink, range and fridge go.

If the user sends a sketch or photo, read the numbers, list them back in one line and ask the user
to confirm any you are unsure of. Do not invent a wall length.

Rules for the `survey` object:

- **All numbers are inches.** 12 ft = 144. Centimetres / 2.54. Millimetres / 25.4.
- Walls are named clockwise: `I` = A; `L` = A, B; `U` = A, B, C; `O` = A, B, C, D. Every wall of the
  shape needs a `length` (24-600).
- Positions are measured from the **left end of the wall as you face it**. Add `"side": "R"` to
  measure from the right end instead.
- Windows and doors use `from` (distance to the frame edge) and `width`.
- Sink, range and fridge use `center` (distance to the middle of the appliance) and, optionally, `width`.
- `ceiling` is 72-240 and defaults to 96.
- `wants` may contain `island`, `peninsula`, `tall`, `oven`.
- Do not put a door or window where the range or fridge stands. Do not put names, phone numbers or
  street addresses in `note`.

```json
{
  "shape": "L",
  "ceiling": 96,
  "walls": [{ "name": "A", "length": 144 }, { "name": "B", "length": 120 }],
  "windows": [{ "wall": "A", "from": 54, "width": 36 }],
  "sink": { "wall": "A", "center": 72 },
  "range": { "wall": "B", "center": 60 },
  "fridge": { "wall": "A", "center": 18, "width": 36 }
}
```

## 2. Generate

**If the CabinetX tools are connected**, call `cabinetx_cloud_generate` with a fresh UUID
`requestId` and the `survey`.

**Otherwise** run the bundled script (Node 18 or later, no dependencies). It sends only the survey
to `https://cabinetx.app` and saves the plan image locally:

```bash
node scripts/generate.mjs survey.json --out kitchen-plan.png
```

Run it from this skill's folder, or use the script's full path. Use `-` in place of the file name to
read the survey from standard input. Guests can generate up to 15 layouts an hour.

## 3. Show the result

- Show the plan image.
- Give both links: `openUrl` opens the 3D view with no sign-in; `signInUrl` saves the layout to the
  user's own CabinetX account and unlocks dimensions, wall elevations and editing. Guest links work
  for 7 days, and anyone who has one can view that layout.
- Say what you assumed (for example a default ceiling height or sink position).
- A guest draft has no dimensions. Do not state cabinet sizes, clearances, product codes or prices.
- It is a concept layout. Tell the user to have the room measured on site before ordering anything.

To try another version, change the survey and generate again with a new `requestId`.

## 4. If it fails

| Error | What to do |
|---|---|
| `invalid_arguments` | The message names the fields. Fix only those and retry. |
| `generation_infeasible_check_measurements` | Something collides, often a door or window behind an appliance. Explain which one and ask the user where to move it. |
| `rate_limit_exceeded` | Wait an hour, or connect an account (below). |
| `sign_in_required` / `design_write_scope_required` | The user needs to connect CabinetX and allow "Generate & edit designs". |

Do not retry the same input more than once.

## 5. Edit, dimensions and saved projects

These need the CabinetX connector and the user's own sign-in. Remote MCP address:

```text
https://cabinetx.app/api/sales-mcp
```

In Claude Code: `claude mcp add --transport http cabinetx https://cabinetx.app/api/sales-mcp`.
Other apps: https://cabinetx.app/mcp/

Once connected, use `cabinetx_mobile_design` to read options, change door style or colour, resize or
move cabinets, run checks and save. Read the available options first and never make up product codes.
Let the user sign in themselves; never ask for or handle a password or sign-in code.
