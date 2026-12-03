"use client";
import {useState} from "react";
import axios from "axios";
export default function Connection() {
 const [status, setStatus] = useState("");
 const server = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
 const read = async () => {try {setStatus(JSON.stringify((await axios.get(`${server}/lab6/status`)).data, null, 2));} catch {setStatus("Unable to reach the database server.");}};
 return <section className="my-5 rounded border p-4"><h2>MongoDB connection</h2><p>Read the Express server’s database connection status.</p><a href={`${server}/lab6/status`} className="mr-4">Server connection status</a><button className="rounded border px-3 py-2" onClick={() => void read()}>Read connection status</button><pre aria-live="polite" className="mt-3 whitespace-pre-wrap">{status || "Click to read the connection status."}</pre></section>;
}
