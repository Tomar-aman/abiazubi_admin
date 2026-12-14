"use client";
import { useEffect, useState } from "react";
import { Alert, Box, Button, FormControlLabel, Switch, TextField } from "@mui/material";
import { Lock, Email, Send } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import FormCard from "@/components/FormCard";
import PasswordField from "@/components/PasswordField";
import { api, setToken, errMsg } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import type { SmtpSettings } from "@/lib/types";

function PasswordCard() {
  const { t } = useT();
  const { notify } = useNotify();
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (pw.length < 8) return setErr(t("At least 8 characters"));
    if (pw !== pw2) return setErr(t("Passwords do not match"));
    setBusy(true);
    try {
      const r = await api<{ token: string }>("/api/auth/change-password", { body: { currentPassword: cur, newPassword: pw } });
      setToken(r.token); // old sessions are invalid now
      setCur(""); setPw(""); setPw2(""); notify(t("Password changed"));
    } catch (e) { setErr(t(errMsg(e))); }
    finally { setBusy(false); }
  };
  return (
    <FormCard title={t("Change password")} icon={<Lock />}>
      <Box component="form" onSubmit={submit} sx={{ display: "grid", gap: 2.2 }}>
        {err && <Alert severity="error">{err}</Alert>}
        <PasswordField label={t("Current password")} value={cur} onChange={e => setCur(e.target.value)} required autoComplete="current-password" />
        <PasswordField label={t("New password")} value={pw} onChange={e => setPw(e.target.value)} required helperText={t("At least 8 characters")} autoComplete="new-password" />
        <PasswordField label={t("Confirm password")} value={pw2} onChange={e => setPw2(e.target.value)} required autoComplete="new-password" />
        <Button type="submit" variant="contained" disabled={busy} sx={{ justifySelf: "start" }}>{t("Save password")}</Button>
      </Box>
    </FormCard>
  );
}

function SmtpCard() {
  const { t } = useT();
  const { notify } = useNotify();
  const { user } = useAuth();
  const [s, setS] = useState({ host: "", port: 587, secure: false, user: "", pass: "", from: "" });
  const [hasPassword, setHasPassword] = useState(false);
  const [to, setTo] = useState(user?.email || "");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api<SmtpSettings>("/api/settings/smtp").then(r => { setS({ host: r.host || "", port: r.port || 587, secure: !!r.secure, user: r.user || "", pass: "", from: r.from || "" }); setHasPassword(r.hasPassword); }).catch(() => undefined);
  }, []);
  const set = (k: string, v: unknown) => setS(p => ({ ...p, [k]: v }));
  const body = () => ({ ...s, port: Number(s.port), pass: s.pass || undefined });
  const save = async () => {
    setBusy(true);
    try { const r = await api<SmtpSettings>("/api/settings/smtp", { method: "PUT", body: body() }); setHasPassword(r.hasPassword); set("pass", ""); notify(t("Saved")); }
    catch (e) { notify(t(errMsg(e)), "error"); }
    finally { setBusy(false); }
  };
  const test = async () => {
    setBusy(true);
    try { await api("/api/settings/smtp/test", { body: { to, smtp: body() } }); notify(t("Test e-mail sent")); }
    catch (e) { notify(errMsg(e), "error"); }
    finally { setBusy(false); }
  };
  return (
    <FormCard title={t("E-mail (SMTP)")} icon={<Email />}>
      <Box sx={{ display: "grid", gap: 2.2 }}>
        <Alert severity="info">{t("Used for welcome and password-reset e-mails.")}</Alert>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" }, gap: 2.2 }}>
          <TextField label={t("SMTP host")} value={s.host} onChange={e => set("host", e.target.value)} placeholder="smtp.example.com" />
          <TextField label={t("Port")} type="number" value={s.port} onChange={e => set("port", e.target.value)} />
          <TextField label={t("Username")} value={s.user} onChange={e => set("user", e.target.value)} autoComplete="off" />
          <PasswordField label={t("Password")} value={s.pass} onChange={e => set("pass", e.target.value)} placeholder={hasPassword ? "••••••••" : ""} helperText={hasPassword ? t("Leave empty to keep the saved password.") : undefined} autoComplete="new-password" />
        </Box>
        <TextField label={t("Sender")} value={s.from} onChange={e => set("from", e.target.value)} placeholder="UniRegional <no-reply@example.com>" />
        <FormControlLabel control={<Switch checked={s.secure} onChange={e => set("secure", e.target.checked)} color="secondary" />} label={t("Use SSL/TLS (port 465)")} />
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
          <Button variant="contained" onClick={save} disabled={busy}>{t("Save")}</Button>
          <Box sx={{ flex: 1 }} />
          <TextField label={t("Test recipient")} value={to} onChange={e => setTo(e.target.value)} sx={{ maxWidth: 260 }} />
          <Button variant="outlined" color="secondary" startIcon={<Send />} onClick={test} disabled={busy || !s.host || !to}>{t("Send test")}</Button>
        </Box>
      </Box>
    </FormCard>
  );
}

export default function SettingsPage() {
  const { t } = useT();
  const { user } = useAuth();
  return (
    <>
      <PageHeader title={t("Settings")} subtitle={user?.email} />
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: user?.role === "superadmin" ? "1fr 1.3fr" : "minmax(0,560px)" }, gap: 3, alignItems: "start" }}>
        <PasswordCard />
        {user?.role === "superadmin" && <SmtpCard />}
      </Box>
    </>
  );
}
