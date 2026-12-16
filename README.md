# CabinetX kitchen design for AI assistants

Tell your AI assistant the wall lengths, or send it a photo of a hand-drawn sketch. You get back a
kitchen cabinet layout: a 2D plan and an interactive 3D link. **The first draft needs no account.**

![Plan of a U-shaped kitchen with an island, generated from the example measurements](assets/skill/kitchen-plan.png)

## Install the skill

```bash
npx skills add JoshLabs-App/cabinetx-mcp --skill kitchen-design
```

Or copy [`skills/kitchen-design`](skills/kitchen-design) into your agent's skills folder. Then ask:

> Design an L-shaped kitchen. Wall A is 12 ft with the sink under a 3 ft window, wall B is 10 ft with
> the range in the middle. Fridge at the left end of wall A.

Try it without an assistant (Node 18 or later, no dependencies):

```bash
node skills/kitchen-design/scripts/generate.mjs skills/kitchen-design/example-survey.json
```

The skill sends only the room survey to `cabinetx.app`. Guest links work for 7 days, and anyone who has
the link can view that layout. CabinetX's layout engine places the cabinets; the assistant only
collects measurements, so you get a layout made of cabinets rather than a guessed picture.
Have the room measured on site before ordering.

## Connect the remote MCP server

Connect an account to see dimensions and wall elevations, edit cabinets and finishes, and open your
saved projects.

```text
https://cabinetx.app/api/sales-mcp
```

| App | How |
|---|---|
| ChatGPT | Settings -> Connectors -> Create, paste the address |
| Claude | [Add CabinetX in Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=CabinetX&connectorUrl=https%3A%2F%2Fcabinetx.app%2Fapi%2Fsales-mcp) |
| Claude Code | `claude mcp add --transport http cabinetx https://cabinetx.app/api/sales-mcp` |
| Gemini CLI | `gemini mcp add --transport http cabinetx https://cabinetx.app/api/sales-mcp` |
| Cursor, VS Code and others | [One-click links](https://cabinetx.app/mcp/) |

Sign-in uses OAuth 2.1 with PKCE. You choose what the assistant may do and can revoke it at any time.

| Tool | What it does | Sign-in |
|---|---|---|
| `cabinetx_measure_form` | Shows a measurement form in apps that support it | No |
| `cabinetx_cloud_generate` | Creates a layout from a room survey | No for a concept draft |
| `cabinetx_mobile_design` | Reads, edits, checks and saves a design | Yes |
| `cabinetx_sales_*` | Looks up your own projects and saves follow-up notes | Yes |

The `claude/`, `openai/` and `server/` folders hold the local bridge for an open CabinetX project on the
same computer. Most people only need the skill or the remote server above.

## Links

[CabinetX](https://cabinetx.app/) | [Support](https://cabinetx.app/support/) | [Privacy](https://cabinetx.app/privacy/) | [Terms](https://cabinetx.app/terms/)

The integration files are provided for use with the CabinetX service; see [LICENSE](LICENSE).
