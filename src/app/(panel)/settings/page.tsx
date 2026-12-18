"use client";
import { useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, Chip, CircularProgress, InputAdornment, Switch, TextField, Typography } from "@mui/material";
import { LockOutlined, MailOutlined, Send, CheckCircle, ShieldOutlined, Dns, Key, AlternateEmail, VerifiedUser, Circle } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import FormCard from "@/components/FormCard";
import PasswordField from "@/components/PasswordField";
import AppLanguageCard from "@/components/AppLanguageCard";
import { api, setToken, errMsg } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import { initials } from "@/lib/format";
import { BRAND, SURFACE } from "@/theme";
import type { SmtpSettings } from "@/lib/types";

/* ---------- small building blocks ---------- */

function SectionLabel({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "#8A94A6", "& svg": { fontSize: 16 } }}>
      {icon}
      <Typography sx={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase" }}>{children}</Typography>
      <Box sx={{ flex: 1, height: "1px", bgcolor: SURFACE.border, ml: 0.5 }} />
    </Box>
  );
}

const LEVELS = [
  { label: "Too short", color: "#E5484D" },
  { label: "Weak", color: "#E5484D" },
  { label: "Fair", color: "#F5A524" },
  { label: "Good", color: "#00ABC7" },
  { label: "Strong", color: "#22A06B" },
];
function strength(pw: string) {
  if (pw.length < 8) return 0;
  let s = 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) s++;
  return Math.min(s, 4);
}

function StrengthMeter({ pw }: { pw: string }) {
  const { t } = useT();
  const s = strength(pw);
  const lvl = LEVELS[s];
  return (
    <Box sx={{ mt: -0.6 }}>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 0.7 }}>
        {[1, 2, 3, 4].map(i => (
          <Box key={i} sx={{ height: 5, borderRadius: 3, bgcolor: pw && i <= Math.max(s, 1) ? lvl.color : "#E9EDF3", transition: `background-color .3s ${SURFACE.ease}` }} />
        ))}
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.8 }}>
        <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{t("Mix upper & lower case, numbers and symbols.")}</Typography>
        {pw && <Typography sx={{ fontSize: 12, fontWeight: 600, color: lvl.color, whiteSpace: "nowrap", ml: 1 }}>{t(lvl.label)}</Typography>}
      </Box>
    </Box>
  );
}

/* ---------- profile banner ---------- */

function ProfileBanner() {
  const { t } = useT();
  const { user } = useAuth();
  if (!user) return null;
  const isSuper = user.role === "superadmin";
  const name = isSuper ? user.name || user.email : user.company?.name || user.email;
  return (
    <Box sx={{
      position: "relative", overflow: "hidden", borderRadius: "20px", mb: 3, p: { xs: 2.5, md: 3.2 }, color: "#fff",
      background: `linear-gradient(120deg, ${BRAND.tealDark} 0%, ${BRAND.teal} 70%, #1FB5BF 100%)`,
      boxShadow: `0 18px 40px -20px ${BRAND.tealDark}`,
    }}>
      <Box sx={{ position: "absolute", right: -60, top: -80, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.18), transparent 70%)" }} />
      <Box sx={{ position: "absolute", right: 140, bottom: -150, width: 260, height: 260, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.12)" }} />
      <Box sx={{ position: "absolute", right: 60, bottom: -190, width: 340, height: 340, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.08)" }} />
      <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 2.2, flexWrap: "wrap" }}>
        <Avatar sx={{ width: 64, height: 64, fontSize: 22, fontWeight: 700, bgcolor: "rgba(255,255,255,0.16)", border: "2px solid rgba(255,255,255,0.45)", backdropFilter: "blur(6px)" }}>{initials(name)}</Avatar>
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography sx={{ fontSize: { xs: 18, md: 21 }, fontWeight: 700, letterSpacing: -0.3 }}>{name}</Typography>
          <Typography sx={{ fontSize: 14, opacity: 0.85 }}>{user.email}</Typography>
        </Box>
        <Chip icon={<VerifiedUser sx={{ fontSize: "16px !important", color: "#fff !important" }} />} label={t(isSuper ? "Super admin" : "Company")}
          sx={{ bgcolor: "rgba(255,255,255,0.16)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)", backdropFilter: "blur(6px)", height: 32, px: 0.5 }} />
      </Box>
    </Box>
  );
}

/* ---------- password ---------- */

function PasswordCard() {
  const { t } = useT();
  const { notify } = useNotify();
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const match = !!pw2 && pw === pw2;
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
    <Box component="form" onSubmit={submit}>
      <FormCard title={t("Change password")} subtitle={t("Other sessions are signed out after the change.")} icon={<LockOutlined />} tone="violet"
        footer={<>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, color: "text.secondary", flex: 1, minWidth: 180 }}>
            <ShieldOutlined sx={{ fontSize: 17 }} /><Typography sx={{ fontSize: 12.5 }}>{t("Stored encrypted")}</Typography>
          </Box>
          <Button type="submit" variant="contained" disabled={busy || !cur || !pw || !pw2} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}>{t("Update password")}</Button>
        </>}>
        <Box sx={{ display: "grid", gap: 2.4 }}>
          {err && <Alert severity="error">{err}</Alert>}
          <PasswordField label={t("Current password")} value={cur} onChange={e => setCur(e.target.value)} required autoComplete="current-password" />
          <PasswordField label={t("New password")} value={pw} onChange={e => setPw(e.target.value)} required autoComplete="new-password" />
          <StrengthMeter pw={pw} />
          <PasswordField label={t("Confirm password")} value={pw2} onChange={e => setPw2(e.target.value)} required autoComplete="new-password"
            error={!!pw2 && !match && pw2.length >= pw.length} helperText={!!pw2 && !match && pw2.length >= pw.length ? t("Passwords do not match") : undefined}
            startAdornment={match ? <InputAdornment position="start"><CheckCircle sx={{ fontSize: 18, color: "success.main" }} /></InputAdornment> : undefined} />
        </Box>
      </FormCard>
    </Box>
  );
}

/* ---------- smtp ---------- */

function SmtpCard() {
  const { t } = useT();
  const { notify } = useNotify();
  const { user } = useAuth();
  const [s, setS] = useState({ host: "", port: 587, secure: false, user: "", pass: "", from: "" });
  const [hasPassword, setHasPassword] = useState(false);
  const [saved, setSaved] = useState(false);
  const [to, setTo] = useState(user?.email || "");
  const [busy, setBusy] = useState<"" | "save" | "test">("");
  useEffect(() => {
    api<SmtpSettings>("/api/settings/smtp").then(r => {
      setS({ host: r.host || "", port: r.port || 587, secure: !!r.secure, user: r.user || "", pass: "", from: r.from || "" });
      setHasPassword(r.hasPassword); setSaved(!!r.host);
    }).catch(() => undefined);
  }, []);
  const set = (k: string, v: unknown) => setS(p => ({ ...p, [k]: v }));
  const body = () => ({ ...s, port: Number(s.port), pass: s.pass || undefined });
  const save = async () => {
    setBusy("save");
    try { const r = await api<SmtpSettings>("/api/settings/smtp", { method: "PUT", body: body() }); setHasPassword(r.hasPassword); setSaved(!!r.host); set("pass", ""); notify(t("Saved")); }
    catch (e) { notify(t(errMsg(e)), "error"); }
    finally { setBusy(""); }
  };
  const test = async () => {
    setBusy("test");
    try { await api("/api/settings/smtp/test", { body: { to, smtp: body() } }); notify(t("Test e-mail sent")); }
    catch (e) { notify(errMsg(e), "error"); }
    finally { setBusy(""); }
  };
  const toggleSecure = (v: boolean) => setS(p => ({ ...p, secure: v, port: v && Number(p.port) === 587 ? 465 : !v && Number(p.port) === 465 ? 587 : p.port }));

  return (
    <FormCard title={t("E-mail (SMTP)")} subtitle={t("Used for welcome and password-reset e-mails.")} icon={<MailOutlined />}
      action={<Chip size="small" icon={<Circle sx={{ fontSize: "9px !important", color: saved ? "#22A06B !important" : "#F5A524 !important" }} />}
        label={t(saved ? "Configured" : "Not configured")}
        sx={{ bgcolor: saved ? "rgba(34,160,107,0.09)" : "rgba(245,165,36,0.12)", color: saved ? "#17804F" : "#A86A00", fontSize: 12, px: 0.4 }} />}
      footer={<>
        <TextField label={t("Test recipient")} value={to} onChange={e => setTo(e.target.value)} sx={{ flex: 1, minWidth: 200, maxWidth: 300 }} />
        <Button variant="outlined" color="secondary" onClick={test} disabled={!!busy || !s.host || !to}
          startIcon={busy === "test" ? <CircularProgress size={16} color="inherit" /> : <Send sx={{ fontSize: "17px !important" }} />}>{t("Send test")}</Button>
        <Box sx={{ flex: 1 }} />
        <Button variant="contained" onClick={save} disabled={!!busy} startIcon={busy === "save" ? <CircularProgress size={16} color="inherit" /> : undefined}>{t("Save settings")}</Button>
      </>}>
      <Box sx={{ display: "grid", gap: 2.4 }}>
        <SectionLabel icon={<Dns />}>{t("Server")}</SectionLabel>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 130px" }, gap: 2 }}>
          <TextField label={t("SMTP host")} value={s.host} onChange={e => set("host", e.target.value)} placeholder="smtp.example.com" />
          <TextField label={t("Port")} type="number" value={s.port} onChange={e => set("port", e.target.value)} />
        </Box>
        <Box onClick={() => toggleSecure(!s.secure)} sx={{
          display: "flex", alignItems: "center", gap: 1.5, p: 1.6, pl: 2, borderRadius: "14px", cursor: "pointer", userSelect: "none",
          border: `1px solid ${s.secure ? BRAND.teal + "55" : SURFACE.border}`, bgcolor: s.secure ? BRAND.teal + "0A" : "#FBFCFE", transition: `all .2s ${SURFACE.ease}`,
        }}>
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{t("Secure connection (SSL/TLS)")}</Typography>
            <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>{t("Usually port 465. Leave off for STARTTLS on port 587.")}</Typography>
          </Box>
          <Switch checked={s.secure} color="secondary" onClick={e => e.stopPropagation()} onChange={e => toggleSecure(e.target.checked)} />
        </Box>

        <SectionLabel icon={<Key />}>{t("Authentication")}</SectionLabel>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
          <TextField label={t("Username")} value={s.user} onChange={e => set("user", e.target.value)} autoComplete="off" />
          <PasswordField label={t("Password")} value={s.pass} onChange={e => set("pass", e.target.value)} placeholder={hasPassword ? "••••••••" : ""}
            helperText={hasPassword ? t("Leave empty to keep the saved password.") : undefined} autoComplete="new-password" />
        </Box>

        <SectionLabel icon={<AlternateEmail />}>{t("Sender")}</SectionLabel>
        <TextField label={t("Sender name & address")} value={s.from} onChange={e => set("from", e.target.value)} placeholder="UniRegional <no-reply@example.com>" />
      </Box>
    </FormCard>
  );
}

export default function SettingsPage() {
  const { t } = useT();
  const { user } = useAuth();
  const isSuper = user?.role === "superadmin";
  return (
    <>
      <PageHeader title={t("Settings")} subtitle={t("Manage your account and system preferences.")} />
      <ProfileBanner />
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: isSuper ? "minmax(0,1fr) minmax(0,1.35fr)" : "minmax(0,560px)" }, gap: 3, alignItems: "start" }}>
        <PasswordCard />
        {isSuper && <SmtpCard />}
      </Box>
      {isSuper && <Box sx={{ mt: 3 }}><AppLanguageCard /></Box>}
    </>
  );
}
