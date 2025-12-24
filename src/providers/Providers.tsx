import React from "react";
import ReactQueryProvider from "./QueryProvider";
import { ThemeProvider } from "next-themes";
import WebThemeProvider from "./WebThemeProvider";
import BlockedUserCheck from "@/components/auth/BlockedUserCheck";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ReactQueryProvider>
      <WebThemeProvider>
        <BlockedUserCheck>{children}</BlockedUserCheck>
      </WebThemeProvider>
    </ReactQueryProvider>
  );
}
