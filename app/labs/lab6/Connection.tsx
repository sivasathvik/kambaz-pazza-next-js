"use client";
import { useState } from "react";
import axios from "axios";
import * as client from "./client";
import type { ConnectionStatus as Status } from "./client";

export default function ConnectionStatus() {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState("");
  const readStatus = async () => {
    setError("");
    try {
      setStatus(await client.fetchConnectionStatus());
    } catch (e) {
      setStatus(null);
      setError(
        axios.isAxiosError(e)
          ? `Could not reach Express: ${e.message}`
          : String(e),
      );
    }
  };
  return (
    <div id="wd-lab6-connection">
      <h3>MongoDB connection</h3>
      <p>
        Students set <code>DATABASE_CONNECTION_STRING</code> on Express. This
        demo checks the server&apos;s database connection status.
      </p>
      <button
        type="button"
        id="wd-lab6-connection-button"
        onClick={readStatus}
        className="mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
      >
        Read connection status
      </button>
      {error ? (
        <p id="wd-lab6-connection-status" className="rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      ) : status ? (
        <p
          id="wd-lab6-connection-status"
          className={`rounded px-3 py-2 ${
            status.connected ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
          }`}
        >
          Database <b>{status.database}</b>: {status.state}
        </p>
      ) : (
        <p id="wd-lab6-connection-status">Click to read the connection status.</p>
      )}
      <hr />
    </div>
  );
}
