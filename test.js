const assert = require("node:assert/strict");
const { calculate } = require("./engine.js");
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, actual + " != " + expected);
near(calculate("2+3*4"), 14);
near(calculate("2^3^2"), 512);
near(calculate("-2^2"), -4);
near(calculate("2^-3"), 0.125);
near(calculate("sin(30)"), 0.5);
near(calculate("sin(pi/2)", "RAD"), 1);
near(calculate("asin(1)"), 90);
near(calculate("sqrt(9)+5!+50%"), 123.5);
near(calculate("log(100)+ln(e)"), 3);
for (const input of ["1/0", "sqrt(-1)", "(-1)!", "2+", "abc(1)", "2(3)"])
  assert.throws(() => calculate(input));
near(calculate("ncr(5,2)"), 10);
near(calculate("npr(5,2)"), 20);
near(calculate("cbrt(-8)+floor(2.8)+ceil(2.1)"), 3);
near(calculate("round(2.5)+ans", "DEG", 7), 10);
near(calculate("sinh(0)+cosh(0)+tanh(0)"), 1);
for (const input of ["ncr(2,3)", "npr(4)", "sin(1,2)", "ncr(2,)", "floor(1,2)"])
  assert.throws(() => calculate(input));
const guide = require("./guide.js");
assert.match(guide.hint("sin(", "DEG", calculate), /parenthesis/);
assert.match(guide.answer("What is a logarithm?", "", "DEG", calculate), /base 10/);
assert.match(guide.answer("2+3", "", "DEG", calculate), /5/);
console.log("All calculator tests passed.");
