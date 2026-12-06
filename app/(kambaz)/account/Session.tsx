"use client";

import type { ReactNode } from "react";
import { useAccountContext } from "./AccountContext";

export default function Session({
  children,
}: {
  children: ReactNode;
}) {
  const { loading } = useAccountContext();
  return loading ? null : children;
}
