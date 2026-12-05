/* Mini Open-JSON-UI renderer: walks a declarative component tree. */
"use strict";

const OpenJsonUIRenderer = (() => {
  function renderNode(node) {
    const el = document.createElement("div");
    const p = node.properties || {};
    const children = node.children || [];

    switch (node.type) {
      case "card": {
        const card = document.createElement("div");
        card.className = "ui-card";
        if (p.title) {
          const h = document.createElement("p");
          h.className = "ui-text heading";
          h.textContent = p.title;
          card.appendChild(h);
        }
        for (const c of children) card.appendChild(renderNode(c));
        el.appendChild(card);
        break;
      }
      case "column": {
        el.className = "ui-column";
        el.style.gap = `${p.gap ?? 10}px`;
        for (const c of children) el.appendChild(renderNode(c));
        break;
      }
      case "row": {
        el.className = "ui-row";
        el.style.gap = `${p.gap ?? 8}px`;
        for (const c of children) el.appendChild(renderNode(c));
        break;
      }
      case "list": {
        el.className = "ui-list";
        for (const item of p.items || []) {
          const row = document.createElement("div");
          row.className = "ui-row";
          row.style.justifyContent = "space-between";
          const label = document.createElement("strong");
          label.textContent = item.label;
          const detail = document.createElement("span");
          detail.className = "ui-text subtle";
          detail.textContent = item.detail || "";
          row.appendChild(label);
          row.appendChild(detail);
          el.appendChild(row);
        }
        break;
      }
      case "text": {
        const t = document.createElement("p");
        t.className = "ui-text" + (p.variant === "subtle" ? " subtle" : p.variant === "heading" ? " heading" : "");
        t.textContent = p.value ?? "";
        el.appendChild(t);
        break;
      }
      case "badge": {
        const b = document.createElement("span");
        b.className = "ui-badge";
        b.textContent = p.label ?? "";
        el.appendChild(b);
        break;
      }
      case "divider": {
        el.appendChild(document.createElement("hr")).className = "ui-divider";
        break;
      }
      case "image": {
        const img = document.createElement("img");
        img.className = "ui-image";
        img.src = p.src || "";
        img.alt = p.alt || "";
        el.appendChild(img);
        break;
      }
      case "button": {
        const btn = document.createElement("button");
        btn.className = "ui-button" + (p.variant === "secondary" ? " secondary" : "");
        btn.textContent = p.label || "Button";
        btn.addEventListener("click", () => alert(`Open-JSON-UI button clicked: ${p.label}`));
        el.appendChild(btn);
        break;
      }
      case "input": {
        const input = document.createElement("input");
        input.className = "ui-textfield";
        input.placeholder = p.placeholder || "";
        el.appendChild(input);
        break;
      }
      default: {
        const unk = document.createElement("div");
        unk.className = "ui-unknown";
        unk.textContent = `unknown type: ${node.type}`;
        el.appendChild(unk);
      }
    }
    return el;
  }

  function render(tree, mountEl) {
    mountEl.innerHTML = "";
    const components = tree?.spec?.components ?? tree?.components ?? (tree?.type ? [tree] : []);
    for (const c of components) mountEl.appendChild(renderNode(c));
  }

  return { render };
})();
