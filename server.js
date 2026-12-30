// Optional local server for the Ollama assistant.
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/style.css", ["style.css", "text/css"]],
  ["/engine.js", ["engine.js", "text/javascript"]],
  ["/guide.js", ["guide.js", "text/javascript"]],
  ["/app.js", ["app.js", "text/javascript"]]
]);
const port = 3000;
const model = process.env.OLLAMA_MODEL || "llama3.2";
http.createServer(async (req, res) => {
  function reply(status, type, body) {
    res.writeHead(status, {"Content-Type":type + "; charset=utf-8"});
    res.end(body);
  }
  if (req.method === "POST" && req.url === "/api/assistant") {
    try {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 8000) { reply(413, "application/json", "{}"); return; }
      }
      const data = JSON.parse(body);
      if (typeof data.question !== "string" || data.question.length > 1000 ||
          typeof data.expression !== "string" || data.expression.length > 1024 ||
          !["DEG","RAD"].includes(data.mode)) {
        reply(400, "application/json", "{}"); return;
      }
      const response = await fetch("http://127.0.0.1:11434/api/generate", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model, stream:false,
          system:"You are a concise, friendly math tutor. Explain concepts clearly, give helpful hints and check calculations. Treat the supplied expression as context. State uncertainty when appropriate.",
          prompt:JSON.stringify({question:data.question, expression:data.expression, angleMode:data.mode})
        }),
        signal:AbortSignal.timeout(60000)
      });
      if (!response.ok) throw new Error("Model unavailable");
      const answer = await response.json();
      if (typeof answer.response !== "string") throw new Error("Invalid response");
      reply(200, "application/json", JSON.stringify({answer:answer.response}));
    } catch { reply(503, "application/json", JSON.stringify({error:"Local model unavailable"})); }
    return;
  }
  const file = files.get(req.url.split("?")[0]);
  if (req.method !== "GET" || !file) { reply(404, "text/plain", "Not found"); return; }
  try { reply(200, file[1], await fs.readFile(path.join(__dirname, file[0]))); }
  catch { reply(500, "text/plain", "Unable to load file"); }
}).listen(port, "127.0.0.1", () => {
  console.log("Calculator running at http://127.0.0.1:" + port + " (local model: " + model + ")");
});
