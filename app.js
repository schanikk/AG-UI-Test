/* Tab navigation + panel wiring. */
"use strict";

(function () {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === tab));
      document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${tab.dataset.tab}`));
    });
  });

  for (const [key, chips] of Object.entries(SPEC_CONCEPTS)) {
    const strip = document.getElementById(`${key}-concepts`);
    for (const c of chips) {
      const chip = document.createElement("span");
      chip.className = "concept-chip";
      chip.textContent = c;
      strip.appendChild(chip);
    }
  }

  /* ------------------------------ A2UI ------------------------------ */
  const a2uiCode = document.getElementById("a2ui-code");
  const a2uiRender = document.getElementById("a2ui-render");
  const a2uiStatus = document.getElementById("a2ui-status");
  const streamBtn = document.getElementById("a2ui-stream");
  const resetBtn = document.getElementById("a2ui-reset");

  function paintCode(uptoIndex) {
    a2uiCode.innerHTML = A2UI_JSONL.map((line, i) => {
      const cls = i < uptoIndex ? "msg-applied" : i === uptoIndex ? "msg-current" : "msg-pending";
      return `<span class="${cls}">${JSON.stringify(line)}</span>`;
    }).join("\n");
  }

  function refreshSurface() {
    const log = document.createElement("div");
    log.className = "ui-action-log";
    a2uiRender.innerHTML = "";
    A2UIRenderer.renderSurface("trip_card_1", a2uiRender, log);
    a2uiRender.appendChild(log);
  }

  let streamTimer = null;
  let applied = 0;

  function streamNext() {
    if (applied >= A2UI_JSONL.length) {
      a2uiStatus.textContent = "stream complete";
      clearInterval(streamTimer);
      streamTimer = null;
      streamBtn.disabled = false;
      streamBtn.textContent = "▶ Replay stream";
      return;
    }
    const msg = A2UI_JSONL[applied];
    const desc = A2UIRenderer.applyMessage(msg);
    paintCode(applied + 1);
    refreshSurface();
    a2uiStatus.textContent = `message ${applied + 1}/${A2UI_JSONL.length}: ${desc}`;
    applied++;
  }

  streamBtn.addEventListener("click", () => {
    if (streamTimer) return;
    streamBtn.disabled = true;
    streamTimer = setInterval(streamNext, 700);
  });

  resetBtn.addEventListener("click", () => {
    clearInterval(streamTimer);
    streamTimer = null;
    applied = 0;
    A2UIRenderer.reset();
    paintCode(0);
    a2uiRender.innerHTML = '<p class="placeholder">Surface cleared. Press “Stream messages”.</p>';
    a2uiStatus.textContent = "idle";
    streamBtn.disabled = false;
    streamBtn.textContent = "▶ Stream messages";
  });

  paintCode(0);
  a2uiRender.innerHTML = '<p class="placeholder">Press “Stream messages” to apply the JSONL stream line by line.</p>';

  /* --------------------------- Open-JSON-UI --------------------------- */
  const ojuCode = document.getElementById("openjsonui-code");
  ojuCode.textContent = JSON.stringify(OPEN_JSON_UI_TREE, null, 2);
  const ojuRender = document.getElementById("openjsonui-render");
  ojuRender.innerHTML = '<p class="placeholder">Press “Render tree”.</p>';
  document.getElementById("openjsonui-render-btn").addEventListener("click", () => {
    OpenJsonUIRenderer.render(OPEN_JSON_UI_TREE, ojuRender);
  });

  /* ------------------------------ MCP-UI ------------------------------ */
  const mcpuiCode = document.getElementById("mcpui-code");
  mcpuiCode.textContent = JSON.stringify(MCP_UI_TOOL_RESULT, (key, value) =>
    key === "text" && typeof value === "string" && value.length > 400
      ? value.slice(0, 400) + "\n…[html truncated in this view — full html is mounted in the iframe]…"
      : value,
    2
  );
  const mcpuiRender = document.getElementById("mcpui-render");
  McpUIRenderer.listen(mcpuiRender);
  document.getElementById("mcpui-render-btn").addEventListener("click", () => {
    McpUIRenderer.render(MCP_UI_TOOL_RESULT, mcpuiRender);
  });
})();
