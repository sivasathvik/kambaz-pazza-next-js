"use client";
import { useState } from "react";

const SYMBOLS: Record<string, string> = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
};

const inputClass = "block w-48 rounded border border-gray-300 px-2 py-1 mb-2";

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const calculate = async (op: string = operation) => {
    setError("");
    setResult("");
    const params = new URLSearchParams({ a, b, operation: op });
    const response = await fetch(`/api/lab5/calculator?${params}`);
    const data = await response.json();
    if (!response.ok) {
      setError(data.error);
      return;
    }
    setResult(`${data.a} ${SYMBOLS[data.operation]} ${data.b} = ${data.result}`);
  };

  return (
    <div id="wd-calculator">
      <h3>Calculator (Next.js Web API)</h3>
      <label htmlFor="wd-calculator-a" className="block">A:</label>
      <input id="wd-calculator-a" className={inputClass} type="number" placeholder="A"
        value={a} onChange={(e) => setA(e.target.value)} />
      <label htmlFor="wd-calculator-b" className="block">B:</label>
      <input id="wd-calculator-b" className={inputClass} type="number" placeholder="B"
        value={b} onChange={(e) => setB(e.target.value)} />
      <label htmlFor="wd-calculator-operation" className="block">Operation:</label>
      <select id="wd-calculator-operation" className={inputClass} value={operation}
        onChange={(e) => {
          setOperation(e.target.value);
          calculate(e.target.value);
        }}>
        <option value="add">+</option>
        <option value="subtract">-</option>
        <option value="multiply">×</option>
        <option value="divide">÷</option>
      </select>
      <button type="button" id="wd-calculator-calculate" onClick={() => calculate()}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700 mb-2">
        Calculate
      </button>
      <input id="wd-calculator-result" className={inputClass} readOnly value={result} />
      {error && (
        <p id="wd-calculator-error" className="rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      )}
      <hr />
    </div>
  );
}
