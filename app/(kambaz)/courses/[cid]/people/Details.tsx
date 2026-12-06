"use client";
import { useEffect, useState } from "react";
import { FaCheck, FaUserCircle } from "react-icons/fa";
import { FaPencil } from "react-icons/fa6";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";
import { useAccountContext, type User } from "../../../account/AccountContext";
export default function PeopleDetails({ uid, onClose, canEdit }: { uid: string; onClose: () => void; canEdit: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const { currentUser, setCurrentUser } = useAccountContext();
  useEffect(() => {
    let active = true;
    client.findUserById(uid).then((next: User) => {
      if (active) { setUser(next); setName(`${next.firstName ?? ""} ${next.lastName ?? ""}`.trim()); }
    }).catch(() => { if (active) setError("Unable to load user"); });
    return () => { active = false; };
  }, [uid]);
  const saveUser = async () => {
    if (!user || !canEdit) return;
    const [firstName, ...rest] = name.trim().split(/\s+/);
    const updatedUser: User = { ...user, firstName, lastName: rest.join(" ") };
    try {
      const saved = await client.updateUser(updatedUser);
      setUser(saved); setEditing(false);
      if (currentUser?._id === uid) setCurrentUser(saved);
      onClose();
    } catch { setError("Unable to save user"); }
  };
  const removeUser = async () => {
    try { await client.deleteUser(uid); if (currentUser?._id === uid) setCurrentUser(null); onClose(); }
    catch { setError("Unable to delete user"); }
  };
  return <aside role="dialog" aria-label="People details" className="wd-people-details fixed top-0 end-0 bottom-0 z-50 w-full max-w-sm overflow-y-auto bg-white p-4 shadow">
    <button type="button" aria-label="Close details" className="wd-close-details absolute end-2 top-2" onClick={onClose}><IoCloseSharp className="text-3xl" /></button>
    <FaUserCircle className="mx-auto my-3 text-4xl text-neutral-500" /><hr />
    {error && <p role="alert">{error}</p>}
    {user && <>
      <form onSubmit={e => { e.preventDefault(); void saveUser(); }}>
        <div className="my-3 flex items-center gap-2 text-lg text-red-700">
          {editing ? <><input aria-label="Full name" required value={name} onChange={e => setName(e.target.value)} className="wd-edit-name min-w-0 flex-1 rounded border px-2 py-1" /><button type="submit" aria-label="Save user" className="wd-save"><FaCheck /></button></> : <><button type="button" disabled={!canEdit} onClick={() => setEditing(true)} className="wd-name flex-1 text-left">{user.firstName} {user.lastName}</button>{canEdit && <button type="button" aria-label="Edit user" className="wd-edit" onClick={e => { e.preventDefault(); setEditing(true); }}><FaPencil /></button>}</>}
        </div>
        {editing ? <div className="space-y-3">
          <label className="block">Email<input type="email" value={user.email || ""} onChange={e => setUser({ ...user, email: e.target.value })} className="block w-full rounded border px-2 py-1" /></label>
          <label className="block">Role<select value={user.role} onChange={e => setUser({ ...user, role: e.target.value })} className="block w-full rounded border px-2 py-1">
            {!["STUDENT", "TA", "FACULTY", "ADMIN"].includes(user.role) && <option>{user.role}</option>}
            {["STUDENT", "TA", "FACULTY", "ADMIN"].map(role => <option key={role}>{role}</option>)}
          </select></label>
        </div> : <><p><b>Email:</b> {user.email}</p><p><b>Roles:</b> <span className="wd-roles">{user.role}</span></p></>}
      </form>
      <p><b>Login ID:</b> <span className="wd-login-id">{user.loginId || user.username}</span></p><p><b>Section:</b> <span className="wd-section">{user.section}</span></p><p><b>Total Activity:</b> <span className="wd-total-activity">{user.totalActivity}</span></p><hr />
      <div className="mt-4 flex justify-end gap-2"><button type="button" className="wd-cancel rounded bg-neutral-200 px-3 py-1" onClick={onClose}>Cancel</button>{canEdit && <button type="button" className="wd-delete rounded bg-red-600 px-3 py-1 text-white" onClick={() => void removeUser()}>Delete</button>}</div>
    </>}
  </aside>;
}
