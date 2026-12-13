import { ReactNode, Suspense } from "react";
import "./kambaz.css";
import { AccountProvider } from "./account/AccountContext";
import Session from "./account/Session";
import KambazNavigation from "./Navigation";
import RecordingCursor from "./RecordingCursor";

export default function KambazLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AccountProvider>
      <RecordingCursor />
      <Session>
      <div id="wd-kambaz" className="font-sans">
        <Suspense fallback={null}>
          <KambazNavigation />
        </Suspense>
        <div className="wd-main-content-offset p-3">{children}</div>
      </div>
      </Session>
    </AccountProvider>
  );
}
