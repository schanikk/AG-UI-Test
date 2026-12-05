/* Mini MCP-UI renderer: mounts a ui:// text/html resource in a sandboxed iframe. */
"use strict";

const McpUIRenderer = (() => {
  function findHtmlResource(toolResult) {
    for (const part of toolResult.content || []) {
      if (part.type === "resource" && part.resource?.mimeType === "text/html") {
        return part.resource;
      }
    }
    return null;
  }

  function render(toolResult, mountEl) {
    mountEl.innerHTML = "";
    const resource = findHtmlResource(toolResult);
    if (!resource) {
      const p = document.createElement("p");
      p.className = "placeholder";
      p.textContent = "No text/html resource found in this tool result.";
      mountEl.appendChild(p);
      return;
    }

    const meta = document.createElement("div");
    meta.className = "ui-surface-meta";
    meta.textContent = `uri: ${resource.uri} · mimeType: ${resource.mimeType} · sandbox="allow-scripts"`;
    mountEl.appendChild(meta);

    const iframe = document.createElement("iframe");
    iframe.className = "ui-iframe";
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.srcdoc = resource.text;
    mountEl.appendChild(iframe);

    const note = document.createElement("div");
    note.className = "ui-action-log";
    note.id = "mcpui-log";
    mountEl.appendChild(note);
  }

  function listen(mountEl) {
    window.addEventListener("message", (event) => {
      const log = mountEl.querySelector("#mcpui-log");
      if (log && event.data && event.data.tool) {
        log.textContent = `postMessage from widget → ${JSON.stringify(event.data)}`;
      }
    });
  }

  return { render, listen };
})();
