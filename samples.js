/* Sample payloads for each generative UI spec. */
"use strict";

/* ------------------------------------------------------------------ */
/* A2UI (Google) — JSONL stream of envelopes against a "surface".     */
/* Concepts showcased: createSurface, updateComponents,              */
/* updateDataModel, beginRendering, adjacency-list component model,   */
/* data binding via {"path": ...}, button Action payloads.           */
/* ------------------------------------------------------------------ */
const A2UI_JSONL = [
  { version: "v0.9.1", createSurface: { surfaceId: "trip_card_1", catalogId: "https://a2ui.org/specification/v0_9_1/catalogs/basic/catalog.json" } },
  { version: "v0.9.1", updateDataModel: { surfaceId: "trip_card_1", contents: { destination: "Kyoto, Japan", days: 5, travelers: 2, budget: 2400, confirmed: false } } },
  { version: "v0.9.1", updateComponents: { surfaceId: "trip_card_1", components: [
    { id: "root", component: "Card", child: "layout" },
    { id: "layout", component: "Column", children: ["title", "subtitle", "divider", "stats_row", "confirm_row"] },
    { id: "title", component: "Text", text: { path: "/destination" }, style: "heading" },
    { id: "subtitle", component: "Text", text: { literal: "5-day itinerary · 2 travelers · budget $2,400" }, style: "subtle" },
    { id: "divider", component: "Divider" },
    { id: "stats_row", component: "Row", children: ["badge_days", "badge_budget"] },
    { id: "badge_days", component: "Text", text: { literal: "5 days" }, style: "badge" },
    { id: "badge_budget", component: "Text", text: { literal: "$2,400 budget" }, style: "badge" },
    { id: "confirm_row", component: "Row", children: ["name_field", "confirm_btn"] },
    { id: "name_field", component: "TextField", label: "Lead traveler", value: { path: "/leadTraveler" }, placeholder: "e.g. Jane Doe" },
    { id: "confirm_btn", component: "Button", label: "Confirm trip", action: { name: "confirmTrip", context: [{ path: "/destination" }, { path: "/leadTraveler" }] } }
  ] } },
  { version: "v0.9.1", beginRendering: { surfaceId: "trip_card_1", root: "root" } },
  { version: "v0.9.1", updateDataModel: { surfaceId: "trip_card_1", contents: { destination: "Kyoto, Japan", days: 5, travelers: 2, budget: 2400, confirmed: true, leadTraveler: "Jane Doe" } } }
];

/* ------------------------------------------------------------------ */
/* Open-JSON-UI (OpenAI) — one declarative JSON component tree.       */
/* Concepts showcased: recursive component tree, typed components     */
/* (card/column/row/text/button/image/badge/divider/list), props.    */
/* ------------------------------------------------------------------ */
const OPEN_JSON_UI_TREE = {
  type: "open-json-ui",
  spec: {
    components: [
      {
        type: "card",
        properties: { title: "Flight deals from SFO" },
        children: [
          {
            type: "column",
            properties: { gap: 10 },
            children: [
              { type: "text", properties: { value: "3 destinations under $300 round-trip", variant: "subtle" } },
              { type: "divider", properties: {} },
              {
                type: "list",
                properties: { items: [
                  { label: "Tokyo — $289", detail: "Mar 12–19 · nonstop" },
                  { label: "Mexico City — $214", detail: "Apr 02–08 · nonstop" },
                  { label: "Vancouver — $198", detail: "May 21–27 · 1 stop" }
                ] }
              },
              {
                type: "row",
                properties: { gap: 8 },
                children: [
                  { type: "badge", properties: { label: "price-drop" } },
                  { type: "button", properties: { label: "View all deals", variant: "primary" } }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
};

/* ------------------------------------------------------------------ */
/* MCP-UI (Microsoft + Shopify) — an MCP tool result carrying a       */
/* ui:// resource with mimeType text/html, mounted in a sandboxed     */
/* iframe. The HTML below is the "remote" widget content.             */
/* ------------------------------------------------------------------ */
const MCP_UI_WIDGET_HTML = `<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 18px; background: #ffffff; color: #1a1a1a; }
  h3 { margin: 0 0 4px; font-size: 16px; }
  .price { font-size: 28px; font-weight: 700; color: #0a7d3b; }
  .meta { color: #666; font-size: 12px; margin-top: 6px; }
  button { margin-top: 12px; background: #1a1a1a; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; cursor: pointer; }
</style>
</head>
<body>
  <h3>Trail Runner Pro GTX</h3>
  <div class="price">$129.99</div>
  <div class="meta">In stock · ships free · 4.8★ (2,314 reviews)</div>
  <button onclick="parent.postMessage({tool:'add_to_cart', args:{sku:'TRP-GTX-42'}}, '*')">Add to cart</button>
</body>
</html>`;

const MCP_UI_TOOL_RESULT = {
  role: "tool",
  tool_call_id: "call_buy_001",
  content: [
    {
      type: "resource",
      resource: {
        uri: "ui://widgets/product-card/1",
        mimeType: "text/html",
        text: MCP_UI_WIDGET_HTML
      }
    }
  ]
};

const SPEC_CONCEPTS = {
  a2ui: [
    "JSONL envelopes (one message per line)",
    "Surfaces: createSurface / deleteSurface",
    "Adjacency-list components (children by id)",
    "Data model + path binding {\"path\": \"/…\"}",
    "Actions with context payloads",
    "Progressive rendering via beginRendering"
  ],
  openjsonui: [
    "Single declarative JSON document",
    "Recursive component tree",
    "Typed components: card, column, row, list, text, badge, button, divider",
    "Props-driven (no ids, no streaming)"
  ],
  mcpui: [
    "Tool result carries a ui:// resource",
    "mimeType text/html → sandboxed iframe",
    "postMessage bridge back to the host app",
    "No client-side component catalog needed"
  ]
};
