(function (root) {
  "use strict";
  function calculate(source, mode = "DEG", ans = 0) {
    if (source.length > 1024) throw new Error("Expression too long");
    const tokens = [];
    let remaining = source.replace(/\s+/g, "");
    while (remaining) {
      const match = remaining.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|^[a-zA-Z]+|^[+\-*/^()!%,]/);
      if (!match) throw new Error("Invalid character");
      tokens.push(match[0]); remaining = remaining.slice(match[0].length);
    }
    let i = 0;
    const peek = () => tokens[i];
    const take = () => tokens[i++];
    const angle = x => mode === "DEG" ? x * Math.PI / 180 : x;
    const inverse = x => mode === "DEG" ? x * 180 / Math.PI : x;
    function permutations(n, r, combination) {
      if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 170)
        throw new Error("Use integers with 0 ≤ r ≤ n ≤ 170");
      let value = 1;
      for (let k = 1; k <= r; k++) value = value * (n - k + 1) / (combination ? k : 1);
      return value;
    }
    const functions = {
      sin: x => Math.sin(angle(x)), cos: x => Math.cos(angle(x)),
      tan: x => Math.tan(angle(x)), asin: x => inverse(Math.asin(x)),
      acos: x => inverse(Math.acos(x)), atan: x => inverse(Math.atan(x)),
      sqrt: Math.sqrt, ln: Math.log, log: Math.log10, abs: Math.abs,
      exp: Math.exp, cbrt: Math.cbrt, floor: Math.floor, ceil: Math.ceil,
      round: Math.round, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
      ncr: (n, r) => permutations(n, r, true),
      npr: (n, r) => permutations(n, r, false)
    };
    function primary() {
      const t = take();
      if (t === "(") {
        const value = sum();
        if (take() !== ")") throw new Error("Missing )");
        return value;
      }
      if (t === "pi") return Math.PI;
      if (t === "e") return Math.E;
      if (t === "ans") return ans;
      if (Object.prototype.hasOwnProperty.call(functions, t)) {
        if (take() !== "(") throw new Error("Missing (");
        const value = sum();
        let second;
        if (peek() === ",") { take(); second = sum(); }
        if (take() !== ")") throw new Error("Missing )");
        const binary = t === "ncr" || t === "npr";
        if (binary !== (second !== undefined)) throw new Error("Wrong number of arguments");
        return functions[t](value, second);
      }
      if (t && /^(?:\d|\.)/.test(t)) return Number(t);
      throw new Error("Incomplete expression");
    }
    function postfix() {
      let value = primary();
      while (peek() === "!" || peek() === "%") {
        if (take() === "%") value /= 100;
        else {
          if (!Number.isInteger(value) || value < 0 || value > 170) throw new Error("Invalid factorial");
          let result = 1;
          for (let n = 2; n <= value; n++) result *= n;
          value = result;
        }
      }
      return value;
    }
    function power() {
      const value = postfix();
      return peek() === "^" ? (take(), value ** unary()) : value;
    }
    function unary() {
      if (peek() === "+") { take(); return unary(); }
      if (peek() === "-") { take(); return -unary(); }
      return power();
    }
    function product() {
      let value = unary();
      while (peek() === "*" || peek() === "/") {
        const op = take(), right = unary();
        value = op === "*" ? value * right : value / right;
      }
      return value;
    }
    function sum() {
      let value = product();
      while (peek() === "+" || peek() === "-") {
        const op = take(), right = product();
        value = op === "+" ? value + right : value - right;
      }
      return value;
    }
    const result = sum();
    if (i !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid result");
    return result;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { calculate };
  else root.calculate = calculate;
})(globalThis);
