"use client";
import Users from "./Users";
import {useAccountContext} from "../AccountContext";
export default function UsersPage() {
 const {currentUser} = useAccountContext();
 if (currentUser?.role !== "ADMIN") return <p>Sign in as an administrator to manage users.</p>;
 return <Users />;
}
