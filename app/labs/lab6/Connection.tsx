"use client";
import { useState } from "react";
import axios from "axios";
const server = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
export default function Connection() {
  const [status, setStatus] = useState("Click to read the connection status.");
  return <section className="my-5 rounded border p-4"><h2>MongoDB connection</h2><p><a href={`${server}/lab6/status`}>Server connection status</a></p><button type="button" className="rounded border px-3 py-2" onClick={async () => { try { setStatus(JSON.stringify((await axios.get(`${server}/lab6/status`)).data, null, 2)); } catch { setStatus("Unable to read connection status"); } }}>Read connection status</button><pre>{status}</pre></section>;
}
