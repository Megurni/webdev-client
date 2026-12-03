"use client";
import {useEffect, useState, useCallback} from "react";
import * as client from "../client";
import type {User} from "../AccountContext";
import PeopleTable from "../../courses/[cid]/people/Table";
export default function Users() {
 const [users, setUsers] = useState<User[]>([]);
 const [role, setRole] = useState(""); const [name, setName] = useState("");
 const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
 const fetchUsers = useCallback(async () => {
  try {setUsers(await client.findAllUsers({role: role || undefined, name: name || undefined})); setError("");}
  catch {setError("Unable to load users from the server");}
 }, [role, name]);
 useEffect(() => {let active = true; client.findAllUsers({role: role || undefined, name: name || undefined}).then(rows => {if (active) {setUsers(rows); setError("");}}).catch(() => {if (active) setError("Unable to load users from the server");}); return () => {active = false;};}, [role, name]);
 const create = async () => {
  setBusy(true);
  try {await client.createUser({firstName: "New", lastName: "User", username: `newuser-${crypto.randomUUID()}`, password: "password123", section: "S101", role: "STUDENT"}); await fetchUsers();}
  catch {setError("Unable to create user");} finally {setBusy(false);}
 };
 return <div id="wd-account-users"><h3>Users</h3>
  <div className="mb-4 flex flex-wrap gap-3"><input aria-label="Search people" className="wd-filter-by-name rounded border px-3 py-2" placeholder="Search people" value={name} onChange={e => setName(e.target.value)} />
   <select aria-label="Filter by role" className="wd-select-role rounded border px-3 py-2" value={role} onChange={e => setRole(e.target.value)}><option value="">All Roles</option>{["STUDENT","TA","FACULTY","ADMIN","USER"].map(r => <option key={r}>{r}</option>)}</select>
   <button onClick={() => void fetchUsers()} className="rounded border px-3 py-2">Find all / Refresh</button><button disabled={busy} className="wd-add-people rounded bg-red-700 px-3 py-2 text-white" onClick={() => void create()}>+ Users</button>
  </div>{error && <p role="alert" className="text-red-700">{error}</p>}<PeopleTable canManage users={users} fetchUsers={() => void fetchUsers()} />
 </div>;
}
