"use client";
import { useCallback, useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import * as client from "../client";
import type { User } from "../AccountContext";
import PeopleTable from "../../courses/[cid]/people/Table";
export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const fetchUsers = useCallback(async () => {
    try {
      const rows = role ? await client.findUsersByRole(role) : name ? await client.findUsersByPartialName(name) : await client.findAllUsers();
      setUsers(rows); setError("");
    } catch { setError("Unable to load users"); }
  }, [role, name]);
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const rows = role ? await client.findUsersByRole(role) : name ? await client.findUsersByPartialName(name) : await client.findAllUsers();
        if (active) { setUsers(rows); setError(""); }
      } catch { if (active) setError("Unable to load users"); }
    };
    void load();
    return () => { active = false; };
  }, [role, name]);
  const createUser = async () => {
    try {
      await client.createUser({ firstName: "New", lastName: `User ${users.length + 1}`, username: `newuser${Date.now()}`, password: "password123", section: "S101", role: "STUDENT" });
      await fetchUsers();
    } catch { setError("Unable to create user"); }
  };
  return <div id="wd-account-users">
    <button type="button" onClick={() => void createUser()} className="wd-add-people float-end rounded bg-red-600 px-3 py-1.5 text-sm text-white"><FaPlus className="me-2 inline" />Users</button>
    <h3>Users</h3>
    <input aria-label="Search people" placeholder="Search people" className="wd-filter-by-name me-2 mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1" value={name} onChange={e => { setName(e.target.value); setRole(""); }} />
    <select aria-label="Filter by role" className="wd-select-role mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1" value={role} onChange={e => { setRole(e.target.value); setName(""); }}>
      <option value="">All Roles</option><option value="STUDENT">Students</option><option value="TA">Assistants</option><option value="FACULTY">Faculty</option><option value="ADMIN">Administrators</option>
    </select>
    {error && <p role="alert">{error}</p>}
    <PeopleTable users={users} fetchUsers={() => void fetchUsers()} canManage />
  </div>;
}
