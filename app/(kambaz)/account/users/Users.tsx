"use client";

import { useEffect, useState, useCallback } from "react";
import { FaPlus } from "react-icons/fa";
import * as client from "../client";
import type { User } from "../AccountContext";
import PeopleTable from "../../courses/[cid]/people/Table";

const roles = [
  ["STUDENT", "Students"], ["TA", "Assistants"],
  ["FACULTY", "Faculty"], ["ADMIN", "Administrators"],
];

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const filters = useCallback(() => role ? { role } : name ? { name } : {}, [role, name]);
  const fetchUsers = useCallback(async () => {
    try { setUsers(await client.findAllUsers(filters())); setError(""); }
    catch { setError("Unable to load users from the server"); }
  }, [filters]);

  useEffect(() => {
    let active = true;
    client.findAllUsers(filters()).then((rows: User[]) => {
      if (active) { setUsers(rows); setError(""); }
    }).catch(() => { if (active) setError("Unable to load users from the server"); });
    return () => { active = false; };
  }, [filters]);

  const createUser = async () => {
    setBusy(true);
    try {
      await client.createUser({ firstName: "New", lastName: `User ${users.length + 1}`, username: `newuser${Date.now()}`, password: "password123", section: "S101", role: "STUDENT" });
      await fetchUsers();
    } catch { setError("Unable to create user"); }
    finally { setBusy(false); }
  };

  return (
    <div id="wd-account-users">
      <button disabled={busy} onClick={() => void createUser()} className="wd-add-people float-end rounded bg-red-600 px-3 py-1.5 text-sm text-white"><FaPlus className="me-2 inline" />Users</button>
      <h3>Users</h3>
      <input aria-label="Search people" placeholder="Search people" className="wd-filter-by-name me-2 mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1" value={name} onChange={(event) => { setName(event.target.value); setRole(""); }} />
      <select aria-label="Filter by role" className="wd-select-role mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1" value={role} onChange={(event) => { setRole(event.target.value); setName(""); }}>
        <option value="">All Roles</option>
        {roles.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <PeopleTable canManage users={users} fetchUsers={() => void fetchUsers()} />
    </div>
  );
}
