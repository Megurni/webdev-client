import "../../globals.css";
import Connection from "./Connection";
import Todos from "./Todos";
import Users from "../../(kambaz)/account/users/Users";
import { AccountProvider } from "../../(kambaz)/account/AccountContext";
export default function Lab6() {
  return <main id="wd-lab6"><h1>Lab 6 — Integrating React with MongoDB</h1><Connection /><Todos /><section className="my-5 rounded border p-4"><h2>Users queries and CRUD</h2><AccountProvider><Users /></AccountProvider></section></main>;
}
