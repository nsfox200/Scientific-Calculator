(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const expression = $("#expression"), result = $("#result"), error = $("#error");
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem("calcStudio." + key)) ?? fallback; }
    catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem("calcStudio." + key, JSON.stringify(value)); } catch {}
  };
  let mode = "DEG", memory = 0, last = 0, finished = false;
  let records = read("history", []);
  if (!Array.isArray(records)) records = [];
  const format = n => String(Number(n.toPrecision(14)));
  const evaluate = () => calculate(expression.value, mode, last);
  function refresh() {
    const value = expression.value.trim();
    error.textContent = "";
    if (!value) result.textContent = "0";
    else {
      try { result.textContent = format(evaluate()); }
      catch { result.textContent = "…"; }
    }
    $("#hint").textContent = mathGuide.hint(value, mode, (s,m) => calculate(s,m,last));
    $("#memoryStatus").textContent = "Memory: " + format(memory);
  }
  function renderHistory() {
    const list = $("#history");
    list.replaceChildren();
    for (const record of records.slice(0,50)) {
      if (!record || typeof record.expression !== "string" || typeof record.answer !== "string") continue;
      const li = document.createElement("li"), button = document.createElement("button");
      button.textContent = record.expression + " = " + record.answer + " · " + record.mode;
      button.title = "Reuse expression";
      button.addEventListener("click", () => {
        expression.value = record.expression;
        mode = record.mode === "RAD" ? "RAD" : "DEG";
        $("#angle").textContent = mode;
        finished = false; refresh(); expression.focus();
      });
      li.append(button); list.append(li);
    }
  }
  function insert(value) {
    if (finished) {
      if (!/^[+\-*/^!%]/.test(value)) expression.value = "";
      finished = false;
    }
    const start = expression.selectionStart ?? expression.value.length;
    const end = expression.selectionEnd ?? start;
    if (expression.value.length - (end - start) + value.length > 1024) return;
    expression.setRangeText(value, start, end, "end");
    refresh();
  }
  function action(value) {
    if (value === "clear") { expression.value = ""; finished = false; refresh(); }
    else if (value === "back") {
      const start = expression.selectionStart, end = expression.selectionEnd;
      expression.setRangeText("", start === end ? Math.max(0,start-1) : start, end, "end");
      finished = false; refresh();
    } else if (value === "equals") {
      if (!expression.value.trim() || finished) return;
      try {
        const answer = format(evaluate());
        records.unshift({expression:expression.value, answer, mode});
        records = records.slice(0,50); save("history", records); renderHistory();
        last = Number(answer); expression.value = answer;
        expression.setSelectionRange(answer.length, answer.length);
        finished = true; refresh();
      } catch (e) { error.textContent = e.message; }
    } else insert(value);
  }
  const keys = [
    ["sin","sin("],["cos","cos("],["tan","tan("],["√","sqrt("],["AC","clear"],
    ["asin","asin("],["acos","acos("],["atan","atan("],["ln","ln("],["⌫","back"],
    ["log","log("],["abs","abs("],["exp","exp("],["xʸ","^"],["÷","/"],
    ["π","pi"],["7","7"],["8","8"],["9","9"],["×","*"],
    ["e","e"],["4","4"],["5","5"],["6","6"],["−","-"],
    ["(","("],["1","1"],["2","2"],["3","3"],["+","+"],
    [")",")"],["0","0"],[".","."],["!","!"],["%","%"],["=","equals"]
  ];
  const extra = [["∛","cbrt("],["floor","floor("],["ceil","ceil("],["round","round("],["sinh","sinh("],["cosh","cosh("],["tanh","tanh("],["nCr","ncr("],["nPr","npr("],[",",","]];
  function addKeys(items, target) {
    for (const [label,value] of items) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label;
      b.className = value === "equals" ? "equal" : value === "clear" ? "clear" :
        ["+","-","*","/","^"].includes(value) ? "op" : value.length > 1 ? "fn" : "";
      b.addEventListener("click", () => action(value));
      $(target).append(b);
    }
  }
  addKeys(keys, "#keys"); addKeys(extra, "#extra");
  document.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.action;
    if (key === "MC") memory = 0;
    else if (key === "MR") { insert("(" + format(memory) + ")"); return; }
    else if (key === "ans") { insert("ans"); return; }
    else {
      try {
        const next = memory + (key === "M+" ? 1 : -1) * evaluate();
        if (!Number.isFinite(next)) throw new Error("Memory overflow");
        memory = next;
      } catch { error.textContent = "Enter a valid expression first."; return; }
    }
    refresh();
  }));
  $("#angle").addEventListener("click", () => {
    mode = mode === "DEG" ? "RAD" : "DEG";
    $("#angle").textContent = mode; finished = false; refresh();
  });
  expression.addEventListener("input", () => { finished = false; refresh(); });
  expression.addEventListener("keydown", event => {
    if (event.key === "Enter") { event.preventDefault(); action("equals"); }
    if (event.key === "Escape") { event.preventDefault(); action("clear"); }
  });
  document.addEventListener("keydown", event => {
    if (event.target.closest("input,textarea,select,summary") || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest("button") && event.key === "Enter") return;
    const map = {Enter:"equals", "=":"equals", Escape:"clear", Backspace:"back"};
    const value = map[event.key] || (/^[0-9.+\-*/^()!%,]$/.test(event.key) ? event.key : null);
    if (value) { event.preventDefault(); action(value); }
  });
  $("#clearHistory").addEventListener("click", () => { records = []; save("history",records); renderHistory(); });
  const themes = ["midnight","aurora","light"];
  function theme(value) {
    const valid = themes.includes(value) ? value : "midnight";
    document.documentElement.dataset.theme = valid; $("#theme").value = valid; save("theme",valid);
  }
  theme(read("theme","midnight"));
  $("#theme").addEventListener("change", event => theme(event.target.value));
  $("#refreshHint").addEventListener("click", refresh);
  async function localAnswer(question) {
    const response = await fetch("/api/assistant", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({question, expression:expression.value, mode}),
      signal:AbortSignal.timeout(65000)
    });
    if (!response.ok) throw new Error("Local AI unavailable");
    const data = await response.json();
    if (typeof data.answer !== "string" || !data.answer.trim()) throw new Error("Empty response");
    return data.answer;
  }
  $("#aiHint").addEventListener("click", async () => {
    if (!expression.value.trim()) { $("#hint").textContent = "Enter an expression first."; return; }
    const current = expression.value, currentMode = mode;
    $("#aiHint").disabled = true;
    $("#hint").textContent = "Waiting for your local model…";
    try {
      const answer = await localAnswer("Give one short hint for this expression without revealing the final answer.");
      if (expression.value === current && mode === currentMode) $("#hint").textContent = answer;
    } catch {
      if (expression.value === current && mode === currentMode)
        $("#hint").textContent = "Local AI is unavailable. Start the Node server and Ollama to use AI hints.";
    } finally { $("#aiHint").disabled = false; }
  });
  $("#assistantMode").addEventListener("change", () => {
    $("#modeNote").textContent = $("#assistantMode").value === "ai"
      ? "Requires the included Node server and a running Ollama model. Questions and the current expression are sent to your local model."
      : "The offline guide uses built-in math explanations.";
  });
  function message(text, role) {
    const p = document.createElement("p");
    p.className = "message " + role; p.textContent = text;
    $("#messages").append(p); $("#messages").scrollTop = $("#messages").scrollHeight;
  }
  let busy = false, chatVersion = 0;
  async function ask(question) {
    if (!question || busy) return;
    message(question,"user");
    if ($("#assistantMode").value === "guide") {
      message(mathGuide.answer(question, expression.value, mode, (s,m) => calculate(s,m,last)),"guide");
      return;
    }
    busy = true; $("#send").disabled = true; $("#explain").disabled = true;
    const version = chatVersion;
    try {
      const answer = await localAnswer(question);
      if (version === chatVersion) message(answer,"guide");
    } catch {
      if (version === chatVersion) message("Local AI is unavailable. Start the included server and Ollama, or switch to Offline math guide.","guide");
    } finally { busy = false; $("#send").disabled = false; $("#explain").disabled = false; }
  }
  $("#askForm").addEventListener("submit", event => {
    event.preventDefault();
    const q = $("#question").value.trim();
    if (q && !busy) { $("#question").value = ""; ask(q); }
  });
  $("#explain").addEventListener("click", () => ask("Explain the current expression."));
  $("#clearChat").addEventListener("click", () => { chatVersion++; $("#messages").replaceChildren(); });
  renderHistory(); refresh();
})();

