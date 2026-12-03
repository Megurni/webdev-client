import {AccountProvider} from "../../(kambaz)/account/AccountContext";
import Connection from "./Connection";
import Todos from "./Todos";
import Users from "../../(kambaz)/account/users/Users";
export default function Lab6() {
 return <main id="wd-lab6" className="max-w-5xl p-4"><h1>Lab 6 — Integrating React with MongoDB</h1><p>Connection status, persistent todos, and user queries through the Node/Express API.</p><Connection /><Todos /><section className="my-5 rounded border p-4"><h2>Users queries and CRUD</h2><AccountProvider><Users /></AccountProvider></section></main>;
}
