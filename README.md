# Scientific Calculator Studio

A responsive JavaScript calculator with three themes, a live hint box, and an optional local AI tutor.

## Start

Open index.html for the calculator and offline math guide. No installation is needed for these features.

For local AI, install Node.js 18 or newer and Ollama. In a terminal, make a model available and start Ollama if it is not already running.

    ollama pull llama3.2
    ollama serve

In a second terminal, open this project folder and run

    node server.js

Visit http://127.0.0.1:3000. Select Local AI (Ollama) in the assistant or use Ask local AI for hint. These actions send the question and current expression to your local Ollama service. The offline guide uses built-in explanations and does not require a model.

To use a different installed Ollama model, set OLLAMA_MODEL before starting the server. For example, in PowerShell

    $env:OLLAMA_MODEL = "your-model-name"
    node server.js

## Calculator

Type directly into the expression field or use the keys. Press Enter to evaluate and Escape to clear while editing the expression. Use explicit multiplication, such as 2*pi.

Features include arithmetic, powers, factorials, percentages, trig and inverse trig, logarithms, roots, rounding, hyperbolic functions, combinations and permutations. DEG and RAD control trigonometry. Memory controls support storing, recalling and clearing values. Ans refers to the last evaluated result. History and theme preferences are saved in browser storage when available.

Examples include sin(30), ncr(5,2), sqrt(81), and 20%*80. Calculations use JavaScript floating-point numbers, so results can have rounding error. The guide provides topic-based hints. Local AI responses can be inaccurate, so check important calculations with the calculator.

## Tests

Run from this folder with Node.js

    node test.js

## Files

- index.html and style.css — interface and themes
- engine.js — expression parser and calculations
- guide.js — offline hints and explanations
- app.js — interface, history, memory and assistant controls
- server.js — optional local server and Ollama connection
- test.js — automated calculation and guide tests
