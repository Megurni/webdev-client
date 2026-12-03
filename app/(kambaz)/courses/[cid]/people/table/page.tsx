"use client";
import {useEffect, useState} from "react";
import {useParams} from "next/navigation";
import * as client from "../../../client";
import type {User} from "../../../../account/AccountContext";
import PeopleTable from "../Table";
export default function PeopleTablePage() {
 const {cid} = useParams<{cid: string}>();
 const [users, setUsers] = useState<User[]>([]); const [error, setError] = useState("");
 const load = async () => {try {setUsers(await client.findUsersForCourse(cid)); setError("");} catch {setError("Unable to load course roster");}};
 useEffect(() => {let active = true; client.findUsersForCourse(cid).then(rows => {if (active) setUsers(rows);}).catch(() => {if (active) setError("Unable to load course roster");}); return () => {active = false;};}, [cid]);
 return <><h2>Course People</h2>{error && <p role="alert">{error}</p>}<PeopleTable users={users} fetchUsers={() => void load()} /></>;
}
