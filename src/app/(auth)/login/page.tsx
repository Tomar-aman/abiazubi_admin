"use client";
import { errMsg } from "@/lib/api";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Alert, Box, Button, Stack, TextField } from "@mui/material";
import AuthShell from "@/components/AuthShell";
import PasswordField from "@/components/PasswordField";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";

export default function LoginPage() {
  const { t } = useT();
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!loading && user) router.replace("/"); }, [user, loading, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try { await login(email, password); router.replace("/"); }
    catch (err) { setError(t(errMsg(err))); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title={t("Log in")} subtitle={t("Manage companies, jobs and master data.")}>
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label={t("E-mail")} type="email" value={email} onChange={e => setEmail(e.target.value)} required autoFocus autoComplete="username" />
          <PasswordField label={t("Password")} value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
          <Box sx={{ textAlign: "right", mt: "4px !important" }}>
            <Link href="/forgot-password" style={{ color: "#00ABC7", fontWeight: 600, fontSize: 13 }}>{t("Forgot password?")}</Link>
          </Box>
          <Button type="submit" variant="contained" size="large" disabled={busy}>{t("Log in")}</Button>
        </Stack>
      </Box>
    </AuthShell>
  );
}
