"use client";
import { useState } from "react";
import Link from "next/link";
import { Alert, Box, Button, Stack } from "@mui/material";
import AuthShell from "@/components/AuthShell";
import PasswordField from "@/components/PasswordField";
import { api, errMsg } from "@/lib/api";
import { useT } from "@/lib/i18n";

export default function ResetPage() {
  const { t } = useT();
  // rendered in the browser only, so the URL can be read directly
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token") || "");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (pw.length < 8) return setError(t("At least 8 characters"));
    if (pw !== pw2) return setError(t("Passwords do not match"));
    setBusy(true);
    try { await api("/api/auth/reset-password", { body: { token, password: pw } }); setDone(true); }
    catch (err) { setError(t(errMsg(err))); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title={t("Set new password")}>
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          {done ? (
            <Alert severity="success">{t("Password updated. You can log in now.")}</Alert>
          ) : (
            <>
              <PasswordField label={t("New password")} value={pw} onChange={e => setPw(e.target.value)} required helperText={t("At least 8 characters")} />
              <PasswordField label={t("Confirm password")} value={pw2} onChange={e => setPw2(e.target.value)} required />
              <Button type="submit" variant="contained" size="large" disabled={busy || !token}>{t("Save password")}</Button>
            </>
          )}
          <Link href="/login" style={{ color: "#0096A4", fontWeight: 600, fontSize: 13, textAlign: "center" }}>{t("Back to login")}</Link>
        </Stack>
      </Box>
    </AuthShell>
  );
}
