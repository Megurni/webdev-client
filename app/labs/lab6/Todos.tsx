"use client";
import {useState} from "react";
import axios from "axios";
type Todo = {_id: string; title: string; completed: boolean};
const api = `${process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000"}/lab6/todos`;
export default function Todos() {
 const [todos, setTodos] = useState<Todo[]>([]); const [title, setTitle] = useState(""); const [filter, setFilter] = useState<boolean | undefined>(); const [error, setError] = useState("");
 const load = async (completed = filter) => {setTodos((await axios.get(api, {params: {completed}})).data);};
 const run = async (action: () => Promise<void>) => {try {await action(); setError("");} catch {setError("Unable to complete todo operation");}};
 const find = (completed?: boolean) => {setFilter(completed); void run(async () => {setTodos((await axios.get(api, {params: {completed}})).data);});};
 return <section className="my-5 rounded border p-4"><h2>Lab 6 todos (Mongoose CRUD)</h2>
  <div className="flex flex-wrap gap-2"><button className="rounded border px-3 py-2" onClick={() => find()}>Find all</button><button className="rounded border px-3 py-2" onClick={() => find(true)}>Find completed</button></div>
  <form className="my-3 flex gap-2" onSubmit={e => {e.preventDefault(); void run(async () => {await axios.post(api, {title: title.trim(), completed: false}); setTitle(""); await load();});}}><input aria-label="Todo title" required value={title} onChange={e => setTitle(e.target.value)} className="rounded border px-3 py-2" placeholder="New todo"/><button disabled={!title.trim()} className="rounded bg-blue-700 px-3 py-2 text-white">Create</button></form>
  {error && <p role="alert" className="text-red-700">{error}</p>}
  <ul>{todos.map(todo => <li key={todo._id} className="my-2 flex flex-wrap items-center gap-3">
   <input aria-label={`Complete ${todo.title}`} type="checkbox" checked={todo.completed} onChange={e => {const completed = e.target.checked; void run(async () => {await axios.put(`${api}/${todo._id}`, {completed}); await load();});}} />
   <input aria-label={`Title for ${todo.title}`} defaultValue={todo.title} key={todo._id + todo.title} className="rounded border p-2" onBlur={e => {const next = e.target.value.trim(); if (next && next !== todo.title) void run(async () => {await axios.put(`${api}/${todo._id}`, {title: next}); await load();});}} />
   <button className="rounded bg-red-700 px-3 py-2 text-white" onClick={() => void run(async () => {await axios.delete(`${api}/${todo._id}`); await load();})}>Delete</button>
  </li>)}</ul>
 </section>;
}
