import { useEffect, useMemo, useState } from "react";

const keys = [
  { label: "AC", action: "clear", tone: "utility" }, { label: "+/−", action: "sign", tone: "utility" },
  { label: "%", action: "percent", tone: "utility" }, { label: "÷", value: "/", tone: "operator" },
  { label: "7", value: "7" }, { label: "8", value: "8" }, { label: "9", value: "9" }, { label: "×", value: "*", tone: "operator" },
  { label: "4", value: "4" }, { label: "5", value: "5" }, { label: "6", value: "6" }, { label: "−", value: "-", tone: "operator" },
  { label: "1", value: "1" }, { label: "2", value: "2" }, { label: "3", value: "3" }, { label: "+", value: "+", tone: "operator" },
  { label: "0", value: "0", wide: true }, { label: ".", value: "." }, { label: "=", action: "equals", tone: "equals" },
];
const symbols = { "/": "÷", "*": "×", "-": "−", "+": "+" };
const trimNumber = (value) => Number.isFinite(value) ? Number(value.toPrecision(12)).toString() : "Error";

export function App() {
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waiting, setWaiting] = useState(false);
  const [expression, setExpression] = useState("Ready");
  const resultSize = useMemo(() => display.length > 13 ? "compact" : display.length > 9 ? "medium" : "large", [display]);

  const calculate = (a, b, op) => op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : op === "/" ? (b === 0 ? NaN : a / b) : b;
  const clearAll = () => { setDisplay("0"); setStored(null); setOperator(null); setWaiting(false); setExpression("Ready"); };

  function inputDigit(value) {
    if (display === "Error" || waiting) { setDisplay(value === "." ? "0." : value); setWaiting(false); return; }
    if (value === "." && display.includes(".")) return;
    if (display.replace("-", "").replace(".", "").length >= 12) return;
    setDisplay((current) => value === "." ? `${current}.` : current === "0" ? value : `${current}${value}`);
  }

  function chooseOperator(next) {
    if (display === "Error") return clearAll();
    const input = Number(display);
    if (operator && stored !== null && !waiting) {
      const result = trimNumber(calculate(Number(stored), input, operator));
      setDisplay(result); setStored(result === "Error" ? null : Number(result));
      setExpression(result === "Error" ? "Undefined" : `${result} ${symbols[next]}`);
    } else { setStored(input); setExpression(`${display} ${symbols[next]}`); }
    setOperator(next); setWaiting(true);
  }

  function equals() {
    if (!operator || stored === null || display === "Error") return;
    const calculation = `${trimNumber(Number(stored))} ${symbols[operator]} ${display}`;
    setExpression(`${calculation} =`); setDisplay(trimNumber(calculate(Number(stored), Number(display), operator)));
    setStored(null); setOperator(null); setWaiting(true);
  }

  function handleAction(key) {
    if (key.action === "clear") return clearAll();
    if (key.action === "equals") return equals();
    if (key.action === "sign") { if (display !== "0" && display !== "Error") setDisplay(String(Number(display) * -1)); return; }
    if (key.action === "percent") { if (display !== "Error") setDisplay(trimNumber(Number(display) / 100)); return; }
    if (["+", "-", "*", "/"].includes(key.value)) return chooseOperator(key.value);
    inputDigit(key.value);
  }

  useEffect(() => {
    const onKeyDown = (event) => {
      if (/^[0-9.]$/.test(event.key)) inputDigit(event.key);
      else if (["+", "-", "*", "/"].includes(event.key)) chooseOperator(event.key);
      else if (event.key === "Enter" || event.key === "=") equals();
      else if (event.key === "Escape") clearAll(); else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return <main className="app-shell">
    <section className="calculator" aria-label="Ion Core calculator">
      <header className="system-bar"><span className="brand">ION CORE</span><span className="status"><i /> ONLINE 2070</span></header>
      <div className="display-panel" aria-live="polite">
        <div className="display-topline"><span>CALC / 01</span><span className="expression">{expression}</span></div>
        <output className={`result ${resultSize}`}>{display}</output>
      </div>
      <div className="divider" />
      <div className="keypad">{keys.map((key) => <button key={key.label} type="button" className={`key ${key.tone || "number"} ${key.wide ? "wide" : ""}`} aria-label={key.label === "+/−" ? "Toggle positive or negative" : key.label} onClick={() => handleAction(key)}>{key.label}</button>)}</div>
      <footer><span>PRECISION / 12</span><span>KEYBOARD ENABLED</span></footer>
    </section>
  </main>;
}
