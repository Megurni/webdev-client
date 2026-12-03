"use client";
import {useEffect, useState} from "react";
import * as client from "../../../account/client";
import {type User, useAccountContext} from "../../../account/AccountContext";
export default function PeopleDetails({uid, onClose, canEdit}: {uid: string; onClose: () => void; canEdit: boolean}) {
 const [user, setUser] = useState<User | null>(null);
 const [editing, setEditing] = useState(false);
 const [error, setError] = useState("");
 const {currentUser, setCurrentUser} = useAccountContext();
 useEffect(() => {
  let active = true;
  client.findUserById(uid).then(value => {if (active) setUser(value);}).catch(() => {if (active) setError("Unable to load user");});
  return () => {active = false;};
 }, [uid]);
 const save = async () => {
  if (!user) return;
  try {const saved = await client.updateUser(user); if (currentUser?._id === uid) setCurrentUser(saved); onClose();}
  catch {setError("Unable to save user");}
 };
 const remove = async () => {
  try {await client.deleteUser(uid); if (currentUser?._id === uid) setCurrentUser(null); onClose();}
  catch {setError("Unable to delete user");}
 };
 return <aside role="dialog" aria-label="People details" className="wd-people-details fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto border-l bg-white p-6 shadow-xl">
  <button aria-label="Close details" className="wd-close-details float-right text-2xl" onClick={onClose}>×</button>
  <h2>People Details</h2>{error && <p role="alert" className="text-red-700">{error}</p>}
  {!user ? <p>Loading…</p> : <>
   {editing ? <form onSubmit={e => {e.preventDefault(); void save();}} className="space-y-3">
    {(["firstName", "lastName", "email", "loginId", "section"] as const).map(key => <label className="block" key={key}>{key}<input type={key === "email" ? "email" : "text"} value={user[key] || ""} onChange={e => setUser({...user, [key]: e.target.value})} className="block w-full rounded border px-2 py-1" /></label>)}
    <label className="block">Role<select value={user.role} onChange={e => setUser({...user, role: e.target.value})} className="block w-full rounded border p-2">{["STUDENT","TA","FACULTY","ADMIN","USER"].map(role => <option key={role}>{role}</option>)}</select></label>
    <button className="wd-save rounded bg-green-700 px-3 py-2 text-white">Save</button>
   </form> : <><h3 className="wd-name">{user.firstName} {user.lastName}</h3><p>{user.email}</p><p>Role: {user.role}</p><p>Login ID: {user.loginId || user.username}</p><p>Section: {user.section}</p><p>Total Activity: {user.totalActivity}</p>{canEdit && <button onClick={() => setEditing(true)} className="wd-edit rounded border px-3 py-2">Edit</button>}</>}
   <div className="mt-6 flex gap-2"><button className="wd-cancel rounded bg-neutral-200 px-3 py-2" onClick={onClose}>Cancel</button>{canEdit && <button className="wd-delete rounded bg-red-700 px-3 py-2 text-white" onClick={() => void remove()}>Delete</button>}</div>
  </>}
 </aside>;
}
