"use client";
import { Suspense, use } from "react";
import { browser } from "react-dom";
import { ThemeProvider, CssBaseline, Box, CircularProgress } from "@mui/material";
import { theme } from "@/theme";
import { LangProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { NotifyProvider } from "@/lib/notify";

/** The admin panel keeps its session in localStorage, so it renders in the browser only. */
function BrowserOnly({ children }: { children: React.ReactNode }) {
  use(browser("The admin session is stored in localStorage."));
  return <>{children}</>;
}

const Loading = () => <Box sx={{ display: "grid", placeItems: "center", height: "100vh" }}><CircularProgress color="secondary" /></Box>;

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Suspense fallback={<Loading />}>
        <BrowserOnly>
          <LangProvider>
            <NotifyProvider>
              <AuthProvider>{children}</AuthProvider>
            </NotifyProvider>
          </LangProvider>
        </BrowserOnly>
      </Suspense>
    </ThemeProvider>
  );
}
