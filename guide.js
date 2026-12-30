(function (root) {
  "use strict";
  const topics = [
    [/\b(sin|cos|tan|trig|trigonometry|sine|cosine|tangent)\b/i, "Trigonometric functions relate angles to ratios. Check DEG or RAD first. For example, sin(30) is 0.5 in DEG mode."],
    [/\b(asin|acos|atan|inverse)\b/i, "Inverse trig functions return an angle. For example, asin(0.5) gives 30 in DEG mode. asin and acos require inputs between −1 and 1."],
    [/\b(log|ln|logarithm|logarithms)\b/i, "log(x) is base 10 and ln(x) is base e. Both require a positive real input. Try log(100) or ln(e)."],
    [/\b(ncr|npr|combination|combinations|permutation|permutations)\b/i, "ncr(n,r) counts selections without order. npr(n,r) counts arrangements where order matters. Try ncr(5,2) = 10."],
    [/\b(factorial|factorials)\b|!/i, "A factorial multiplies the positive integers up to n. For example, 5! = 5 × 4 × 3 × 2 × 1 = 120. Also, 0! = 1."],
    [/\b(sqrt|cbrt|root|roots|square root)\b/i, "sqrt(x) returns the nonnegative square root of x. cbrt(x) returns the cube root and also accepts negative values."],
    [/\b(power|powers|exponent|exponents|square|exponential)\b|\^/i, "Use ^ for powers, such as 2^3 = 8. Powers associate from right to left. Use parentheses to make grouping clear."],
    [/\b(percent|percentage|percentages)\b|%/i, "The % key divides the preceding value by 100. For 20% of 80, enter 20%*80."],
    [/\b(memory|ans)\b/i, "M+ and M− add or subtract the displayed value from memory. MR inserts memory, MC clears it, and Ans inserts the last evaluated result."],
    [/\b(round|floor|ceil|rounding)\b/i, "round(x) rounds to the nearest integer, floor(x) rounds down, and ceil(x) rounds up."]
  ];
  function hint(expression, mode, calculate) {
    const s = expression.trim();
    if (!s) return "Start with an expression such as 3*(2+5), sin(30), or ncr(5,2).";
    if ((s.match(/\(/g) || []).length > (s.match(/\)/g) || []).length)
      return "Close each open parenthesis with ) to finish your expression.";
    if (/[+\-*/^,]$/.test(s)) return "Add the next value after the operator.";
    try { calculate(s, mode); }
    catch { return "Check the function names, parentheses and input ranges. Division by zero and negative square roots have no finite real result here."; }
    const topic = topics.find(([pattern]) => pattern.test(s));
    return topic ? topic[1] : "Evaluate parentheses first, then powers, multiplication and division, and finally addition and subtraction.";
  }
  function answer(question, expression, mode, calculate) {
    const topic = topics.find(([pattern]) => pattern.test(question));
    if (topic) return topic[1];
    if (/\b(hint|explain|current|help)\b/i.test(question)) return hint(expression, mode, calculate);
    const candidate = question.trim().replace(/^what is\s+/i, "").replace(/\?$/, "");
    try { return candidate + " = " + Number(calculate(candidate, mode).toPrecision(14)); }
    catch { return "The offline guide can explain trig, logarithms, roots, powers, factorials, percentages, rounding and combinations. Try asking about one of these or enter a calculation."; }
  }
  const api = { hint, answer };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.mathGuide = api;
})(globalThis);
