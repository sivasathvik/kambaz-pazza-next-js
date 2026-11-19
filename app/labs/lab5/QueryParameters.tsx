"use client";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

const inputClass = "block w-48 rounded border border-gray-300 px-2 py-1 mb-2";
const buttonClass =
  "inline-block rounded bg-blue-600 px-3 py-1 text-white no-underline hover:bg-blue-700 me-2 mb-2";

export default function QueryParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div id="wd-query-parameters">
      <h3>Query Parameters</h3>
      <input id="wd-query-parameter-a" className={inputClass} type="number"
        value={a} onChange={(e) => setA(e.target.value)} />
      <input id="wd-query-parameter-b" className={inputClass} type="number"
        value={b} onChange={(e) => setB(e.target.value)} />
      <a id="wd-query-parameter-add" className={buttonClass}
        href={`${HTTP_SERVER}/lab5/calculator?operation=add&a=${a}&b=${b}`}>
        Add {a} + {b}
      </a>
      <a id="wd-query-parameter-subtract" className={buttonClass}
        href={`${HTTP_SERVER}/lab5/calculator?operation=subtract&a=${a}&b=${b}`}>
        Subtract {a} - {b}
      </a>
      <a id="wd-query-parameter-multiply" className={buttonClass}
        href={`${HTTP_SERVER}/lab5/calculator?operation=multiply&a=${a}&b=${b}`}>
        Multiply {a} &times; {b}
      </a>
      <a id="wd-query-parameter-divide" className={buttonClass}
        href={`${HTTP_SERVER}/lab5/calculator?operation=divide&a=${a}&b=${b}`}>
        Divide {a} &divide; {b}
      </a>
      <hr />
    </div>
  );
}
