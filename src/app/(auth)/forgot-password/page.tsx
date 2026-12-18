"use client";
import { useState } from "react";
import Link from "next/link";
import { Alert, Box, Button, Stack, TextField } from "@mui/material";
import AuthShell from "@/components/AuthShell";
import { api, errMsg } from "@/lib/api";
import { useT } from "@/lib/i18n";

export default function ForgotPage() {
  const { t } = useT();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try { await api("/api/auth/forgot-password", { body: { email } }); setSent(true); }
    catch (err) { setError(t(errMsg(err))); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title={t("Forgot password?")} subtitle={t("We will send you a link to set a new password.")}>
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          {sent ? (
            <Alert severity="success">{t("If the e-mail exists, a reset link has been sent")}</Alert>
          ) : (
            <>
              <TextField label={t("E-mail")} type="email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
              <Button type="submit" variant="contained" size="large" disabled={busy}>{t("Send link")}</Button>
            </>
          )}
          <Link href="/login" style={{ color: "#00ABC7", fontWeight: 600, fontSize: 13, textAlign: "center" }}>{t("Back to login")}</Link>
        </Stack>
      </Box>
    </AuthShell>
  );
}
