"use client";
import { useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import { useAccountContext, type User } from "../../../account/AccountContext";
import PeopleDetails from "./Details";
export default function PeopleTable({ users = [], fetchUsers, canManage = false }: {
  users?: User[]; fetchUsers?: () => void; canManage?: boolean;
}) {
  const [uid, setUid] = useState<string | null>(null);
  const { currentUser } = useAccountContext();
  const canEdit = canManage || Boolean(currentUser && ["ADMIN", "FACULTY"].includes(currentUser.role));
  return <div id="wd-people-table" className="overflow-x-auto">
    {uid && <PeopleDetails key={uid} uid={uid} canEdit={canEdit} onClose={() => { setUid(null); fetchUsers?.(); }} />}
    <table className="w-full border-collapse text-left text-sm">
      <thead><tr className="border-b border-neutral-300">{["Name", "Login ID", "Section", "Role", "Last Activity", "Total Activity"].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{users.map(user => <tr key={user._id} className="odd:bg-neutral-50">
        <td className="wd-full-name p-2"><button className="text-red-700" onClick={() => setUid(user._id)}><FaUserCircle className="me-2 inline text-3xl text-neutral-500" /><span className="wd-first-name">{user.firstName}</span>{" "}<span className="wd-last-name">{user.lastName}</span></button></td>
        <td className="wd-login-id p-2">{user.loginId || user.username}</td><td className="wd-section p-2">{user.section}</td><td className="wd-role p-2">{user.role}</td><td className="wd-last-activity p-2">{user.lastActivity?.slice(0, 10)}</td><td className="wd-total-activity p-2">{user.totalActivity}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
