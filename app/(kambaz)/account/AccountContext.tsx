"use client";
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import * as client from "./client";
import usersJson from "../database/users.json";
export type User = (typeof usersJson)[number];
export const emptyUser: User = {
  _id: "",
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  email: "",
  role: "STUDENT",
  loginId: "",
  section: "",
  lastActivity: "",
  totalActivity: "",
  dob: "",
};
type AccountContextValue = {
  currentUser: User | null;
  loading: boolean;
  setCurrentUser: (user: User | null) => void;
  users: User[];
  addUser: (user: User) => void;
};
const AccountContext = createContext<AccountContextValue | null>(null);
export function AccountProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    client.profile().then(user => { if (active) setCurrentUser(user); }).catch(() => {}).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const [users, setUsers] = useState<User[]>(usersJson);
  const addUser = (user: User) => setUsers((rows) => [...rows, user]);
  return (
    <AccountContext.Provider
      value={{ currentUser, loading, setCurrentUser, users, addUser }}
    >
      {children}
    </AccountContext.Provider>
  );
}
export function useAccountContext() {
  const value = useContext(AccountContext);
  if (!value)
    throw new Error("useAccountContext must be used inside AccountProvider");
  return value;
}
