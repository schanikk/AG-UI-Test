# Generative UI Playground

A zero-dependency, single-page app that showcases the three generative UI
specs referenced by [AG-UI's Generative UI docs](https://docs.ag-ui.com/concepts/generative-ui-specs):

| Tab | Spec | What it demonstrates |
| --- | --- | --- |
| A2UI | [A2UI](https://a2ui.org) (Google) | JSONL streaming envelopes — `createSurface`, `updateComponents`, `updateDataModel`, `beginRendering` — an adjacency-list component model, data binding via `{"path": "/…"}`, and button actions with context payloads. Press **Stream messages** to watch the surface render progressively. |
| Open-JSON-UI | Open-JSON-UI (OpenAI) | A single declarative JSON component tree (`card`, `column`, `row`, `list`, `text`, `badge`, `button`, `divider`) rendered by a client-side component map. |
| MCP-UI | MCP-UI (Microsoft + Shopify) | An MCP tool result carrying a `ui://…` resource with `mimeType: text/html`, mounted in a sandboxed iframe; the widget talks back via `postMessage`. |

AG-UI itself is not a generative UI spec — it is the bidirectional transport
that carries these payloads between agent and app.

## Run

No build step. Either open `index.html` directly, or serve the folder:

```bash
cd genui-playground
python3 -m http.server 8000
# then open http://localhost:8000
```

## Files

- `index.html` — layout, tabs, panels
- `styles.css` — dark theme + mini component catalog styles
- `samples.js` — sample payloads for each spec
- `a2ui.js` — mini A2UI renderer (surfaces, components, data model, actions)
- `openjsonui.js` — mini Open-JSON-UI tree renderer
- `mcpui.js` — MCP-UI `ui://` iframe mounter
- `app.js` — tab wiring + A2UI stream replay
