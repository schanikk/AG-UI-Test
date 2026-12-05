/* Mini A2UI renderer: consumes JSONL envelopes and progressively renders surfaces. */
"use strict";

const A2UIRenderer = (() => {
  const surfaces = new Map();

  function getSurface(surfaceId) {
    if (!surfaces.has(surfaceId)) {
      surfaces.set(surfaceId, { components: new Map(), data: {}, root: null });
    }
    return surfaces.get(surfaceId);
  }

  function resolvePath(data, path) {
    if (typeof path !== "string" || !path.startsWith("/")) return undefined;
    return path.split("/").filter(Boolean).reduce((acc, key) => (acc == null ? acc : acc[key]), data);
  }

  function resolveValue(surface, value) {
    if (value && typeof value === "object") {
      if ("path" in value) return resolvePath(surface.data, value.path);
      if ("literal" in value) return value.literal;
    }
    return value;
  }

  function applyMessage(msg) {
    if (msg.createSurface) {
      const { surfaceId } = msg.createSurface;
      surfaces.set(surfaceId, { components: new Map(), data: {}, root: null, catalogId: msg.createSurface.catalogId });
      return `created surface "${surfaceId}"`;
    }
    if (msg.updateComponents) {
      const surface = getSurface(msg.updateComponents.surfaceId);
      for (const c of msg.updateComponents.components) surface.components.set(c.id, c);
      return `updated ${msg.updateComponents.components.length} components on "${msg.updateComponents.surfaceId}"`;
    }
    if (msg.updateDataModel) {
      const surface = getSurface(msg.updateDataModel.surfaceId);
      surface.data = msg.updateDataModel.contents;
      return `data model replaced on "${msg.updateDataModel.surfaceId}"`;
    }
    if (msg.beginRendering) {
      const surface = getSurface(msg.beginRendering.surfaceId);
      surface.root = msg.beginRendering.root;
      return `beginRendering root="${msg.beginRendering.root}"`;
    }
    if (msg.deleteSurface) {
      surfaces.delete(msg.deleteSurface.surfaceId);
      return `deleted surface "${msg.deleteSurface.surfaceId}"`;
    }
    return "unknown message";
  }

  function resolveContext(surface, context) {
    return (context || []).map((entry) => (entry && "path" in entry ? resolvePath(surface.data, entry.path) : entry));
  }

  function renderComponent(surface, comp, log) {
    const el = document.createElement("div");
    const props = { ...comp };
    delete props.id;
    delete props.component;

    switch (comp.component) {
      case "Card": {
        el.className = "ui-card";
        if (comp.child) el.appendChild(renderComponent(surface, surface.components.get(comp.child), log));
        break;
      }
      case "Column": {
        el.className = "ui-column";
        for (const id of comp.children || []) {
          const child = surface.components.get(id);
          el.appendChild(child ? renderComponent(surface, child, log) : placeholder(id));
        }
        break;
      }
      case "Row": {
        el.className = "ui-row";
        for (const id of comp.children || []) {
          const child = surface.components.get(id);
          el.appendChild(child ? renderComponent(surface, child, log) : placeholder(id));
        }
        break;
      }
      case "List": {
        el.className = "ui-list";
        for (const id of comp.children || []) {
          const child = surface.components.get(id);
          el.appendChild(child ? renderComponent(surface, child, log) : placeholder(id));
        }
        break;
      }
      case "Text": {
        const p = document.createElement("p");
        p.className = "ui-text" + (props.style ? " " + props.style : "");
        if (props.style === "badge") p.classList.add("ui-badge");
        p.textContent = resolveValue(surface, props.text) ?? "…";
        el.appendChild(p);
        break;
      }
      case "Divider": {
        el.appendChild(document.createElement("hr")).className = "ui-divider";
        break;
      }
      case "Image": {
        const img = document.createElement("img");
        img.className = "ui-image";
        img.src = resolveValue(surface, props.url) || "";
        img.alt = resolveValue(surface, props.alt) || "";
        el.appendChild(img);
        break;
      }
      case "TextField": {
        const wrap = document.createElement("div");
        wrap.className = "ui-column";
        wrap.style.gap = "4px";
        if (props.label) {
          const label = document.createElement("span");
          label.className = "ui-field-label";
          label.textContent = resolveValue(surface, props.label);
          wrap.appendChild(label);
        }
        const input = document.createElement("input");
        input.className = "ui-textfield";
        input.placeholder = resolveValue(surface, props.placeholder) || "";
        input.value = resolveValue(surface, props.value) ?? "";
        input.addEventListener("input", () => {
          const path = props.value && props.value.path;
          if (path) {
            const keys = path.split("/").filter(Boolean);
            let target = surface.data;
            for (const k of keys.slice(0, -1)) target = target[k] ??= {};
            target[keys[keys.length - 1]] = input.value;
            if (log) log(`data model updated: ${path} = "${input.value}"`);
          }
        });
        wrap.appendChild(input);
        el.appendChild(wrap);
        break;
      }
      case "Button": {
        const btn = document.createElement("button");
        btn.className = "ui-button" + (props.variant === "secondary" ? " secondary" : "");
        btn.textContent = resolveValue(surface, props.label) || "Button";
        btn.addEventListener("click", () => {
          const payload = { name: props.action?.name, context: resolveContext(surface, props.action?.context) };
          if (log) log(`action fired → ${JSON.stringify(payload)}`);
        });
        el.appendChild(btn);
        break;
      }
      default: {
        const unk = document.createElement("div");
        unk.className = "ui-unknown";
        unk.textContent = `unknown component: ${comp.component}`;
        el.appendChild(unk);
      }
    }
    return el;
  }

  function placeholder(id) {
    const d = document.createElement("div");
    d.className = "ui-unknown";
    d.textContent = `…waiting for "${id}" (progressive rendering)`;
    return d;
  }

  function renderSurface(surfaceId, mountEl, logEl) {
    const surface = surfaces.get(surfaceId);
    mountEl.innerHTML = "";
    if (!surface) return;
    const meta = document.createElement("div");
    meta.className = "ui-surface-meta";
    meta.textContent = `surface: ${surfaceId} · root: ${surface.root ?? "—"} · data: ${JSON.stringify(surface.data)}`;
    mountEl.appendChild(meta);
    if (surface.root && surface.components.has(surface.root)) {
      mountEl.appendChild(renderComponent(surface, surface.components.get(surface.root), logEl ? (t) => log(logEl, t) : null));
    } else if (!surface.root) {
      const p = document.createElement("p");
      p.className = "placeholder";
      p.textContent = "Components received — waiting for beginRendering…";
      mountEl.appendChild(p);
    }
  }

  function log(logEl, text) {
    logEl.textContent += (logEl.textContent ? "\n" : "") + text;
    logEl.scrollTop = logEl.scrollHeight;
  }

  function reset() {
    surfaces.clear();
  }

  return { applyMessage, renderSurface, reset, surfaces };
})();
