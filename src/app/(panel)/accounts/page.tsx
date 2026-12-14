"use client";
import { useEffect, useState } from "react";
import DateCell from "@/components/DateCell";
import { Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, MenuItem, TextField, Tooltip, Typography } from "@mui/material";
import { Add, QrCode2, LockReset, MarkEmailRead, MailOutlined } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import ListToolbar from "@/components/ListToolbar";
import StatusChip from "@/components/StatusChip";
import RowActions from "@/components/RowActions";
import CompanyCell from "@/components/CompanyCell";
import PasswordInput from "@/components/PasswordInput";
import CopyField from "@/components/CopyField";
import StatusSwitch from "@/components/StatusSwitch";
import QrCard from "@/components/QrCard";
import { useList } from "@/components/useList";
import { useRowOps } from "@/components/useRowOps";
import { useOptions } from "@/components/useOptions";
import { api, ApiError, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import type { User, Company, Named, AccountResult } from "@/lib/types";

type Result = { title: string; email: string; password?: string; emailSent: boolean };

function CreateDialog({ onClose, onDone, presetCompany }: { onClose: () => void; onDone: (r: Result) => void; presetCompany?: Named | null }) {
  const { t } = useT();
  const { notify } = useNotify();
  const industries = useOptions("/api/industries");
  // "Create login" on a company page passes that company; otherwise a new company is created.
  const existing = presetCompany || null;
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [password, setPassword] = useState("");
  const [generate, setGenerate] = useState(false);
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [sendEmail, setSendEmail] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setErrors({});
    const body: Record<string, unknown> = { email, status, sendEmail, generatePassword: generate, password: generate ? undefined : password, industry: industry || undefined };
    if (existing) body.companyId = existing._id; else body.companyName = companyName;
    setBusy(true);
    try {
      const r = await api<AccountResult>("/api/accounts", { body });
      onDone({ title: t("Company account created"), email: r.account.email, password: r.password, emailSent: r.emailSent });
    } catch (e) {
      const err = e as ApiError;
      if (err.details) setErrors(Object.fromEntries(err.details.map(d => [d.path, t(d.message)])));
      notify(t(err.message), "error");
    } finally { setBusy(false); }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>{t("New company account")}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: "grid", gap: 2.2, pt: 1 }}>
          {existing ? (
            <TextField label={t("Company")} value={existing.name} disabled error={!!errors.companyId} helperText={errors.companyId} />
          ) : (
            <TextField label={t("Company name")} required value={companyName} onChange={e => setCompanyName(e.target.value)} error={!!errors.companyName} helperText={errors.companyName} autoFocus />
          )}
          <TextField select label={t("Industry")} value={industry} onChange={e => setIndustry(e.target.value)} helperText={existing ? t("Leave empty to keep the current industry.") : undefined}>
            <MenuItem value="">{t("– none –")}</MenuItem>
            {industries.map(i => <MenuItem key={i._id} value={i._id}>{i.name}</MenuItem>)}
          </TextField>
          <TextField label={t("Login e-mail")} type="email" required value={email} onChange={e => setEmail(e.target.value)} error={!!errors.email} helperText={errors.email} autoComplete="off" />
          <PasswordInput value={password} onChange={setPassword} generate={generate} setGenerate={setGenerate} required error={errors.password} />
          <StatusSwitch value={status} onChange={setStatus} hint={t("Inactive accounts cannot log in.")} />
          <FormControlLabel control={<Checkbox checked={sendEmail} onChange={e => setSendEmail(e.target.checked)} color="secondary" />} label={t("Send welcome e-mail with login URL and password")} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">{t("Cancel")}</Button>
        <Button variant="contained" onClick={submit} disabled={busy}>{t("Create account")}</Button>
      </DialogActions>
    </Dialog>
  );
}

function EditDialog({ account, onClose, onDone }: { account: User; onClose: () => void; onDone: (r?: Result) => void }) {
  const { t } = useT();
  const { notify } = useNotify();
  const [email, setEmail] = useState(account.email);
  const [status, setStatus] = useState<"active" | "inactive">(account.status);
  const [changePw, setChangePw] = useState(false);
  const [password, setPassword] = useState("");
  const [generate, setGenerate] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const body: Record<string, unknown> = { email, status };
      if (changePw) Object.assign(body, { generatePassword: generate, password: generate ? undefined : password, sendEmail });
      const r = await api<AccountResult>(`/api/accounts/${account._id}`, { method: "PATCH", body });
      if (changePw) onDone({ title: t("Password changed"), email: r.account.email, password: r.password, emailSent: r.emailSent });
      else { notify(t("Saved")); onDone(); }
    } catch (e) { notify(t(errMsg(e)), "error"); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>{t("Edit company account")}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: "grid", gap: 2.2, pt: 1 }}>
          <TextField label={t("Company")} value={account.company?.name || ""} disabled />
          <TextField label={t("Login e-mail")} type="email" value={email} onChange={e => setEmail(e.target.value)} />
          <StatusSwitch value={status} onChange={setStatus} hint={t("Inactive accounts cannot log in.")} />
          <FormControlLabel control={<Checkbox checked={changePw} onChange={e => setChangePw(e.target.checked)} color="secondary" />} label={t("Set a new password")} />
          {changePw && (
            <>
              <PasswordInput value={password} onChange={setPassword} generate={generate} setGenerate={setGenerate} label={t("New password")} />
              <FormControlLabel control={<Checkbox checked={sendEmail} onChange={e => setSendEmail(e.target.checked)} color="secondary" />} label={t("Send the new password by e-mail")} />
            </>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">{t("Cancel")}</Button>
        <Button variant="contained" onClick={submit} disabled={busy}>{t("Save changes")}</Button>
      </DialogActions>
    </Dialog>
  );
}

function ResultDialog({ r, onClose }: { r: Result; onClose: () => void }) {
  const { t } = useT();
  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>{r.title}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: "grid", gap: 2, pt: 1 }}>
          {r.emailSent ? <Alert severity="success" icon={<MarkEmailRead />}>{t("The e-mail has been sent to {email}.", { email: r.email })}</Alert>
            : <Alert severity="warning">{t("No e-mail was sent. Please pass on the details yourself.")}</Alert>}
          <CopyField label={t("E-mail")} value={r.email || ""} />
          {r.password && <CopyField label={t("Password")} value={r.password} mono />}
          {r.password && <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{t("The password is shown only once.")}</Typography>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}><Button variant="contained" onClick={onClose}>{t("Done")}</Button></DialogActions>
    </Dialog>
  );
}

export default function AccountsPage() {
  const { t } = useT();
  const { notify, confirm } = useNotify();
  const L = useList<User>("/api/accounts");
  const ops = useRowOps("/api/accounts", L.reload);
  const [creating, setCreating] = useState(() => new URLSearchParams(window.location.search).has("new"));
  const [preset, setPreset] = useState<Named | null>(null);
  const [editing, setEditing] = useState<User | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [qr, setQr] = useState<User | null>(null);

  // /accounts?new=1 or /accounts?company=<id> (create login for an existing company)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const cid = p.get("company");
    if (cid) api<Company>(`/api/companies/${cid}`).then(c => { setPreset({ _id: c._id, name: c.name }); setCreating(true); }).catch(() => undefined);
    if (cid || p.get("new")) window.history.replaceState(null, "", "/accounts");
  }, []);

  const sendReset = async (u: User) => {
    if (!(await confirm({ title: t("Send password reset link?"), message: t("{email} receives a link to set a new password.", { email: u.email }), confirmText: t("Send") }))) return;
    try { await api(`/api/accounts/${u._id}/send-reset`, { method: "POST" }); notify(t("Reset link sent")); }
    catch (e) { notify(t(errMsg(e)), "error"); }
  };

  return (
    <>
      <PageHeader title={t("Company accounts")} subtitle={t("Logins for companies. Only super admins can create them.")}
        actions={<Button variant="contained" startIcon={<Add />} onClick={() => { setPreset(null); setCreating(true); }}>{t("New company account")}</Button>} />
      <DataTable<User>
        {...{ rows: L.data.items, total: L.data.total, page: L.page, limit: L.limit, loading: L.loading, error: L.error }}
        onPage={L.setPage} onLimit={L.setLimit}
        onRowClick={L.trash ? undefined : r => setEditing(r)}
        toolbar={<ListToolbar search={L.search} setSearch={L.setSearch} status={L.status} setStatus={L.setStatus} trash={L.trash} setTrash={L.setTrash} placeholder={t("Search company or e-mail …")} />}
        cols={[
          { key: "company", label: "Company", render: r => <CompanyCell name={r.company?.name || "–"} logo={r.company?.logo} sub={r.company?.industry?.name} /> },
          { key: "email", label: "Login e-mail", render: r => <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}><MailOutlined sx={{ fontSize: 16, color: "#9AA4B2" }} /><Typography sx={{ fontSize: 14 }} noWrap>{r.email}</Typography></Box> },
          { key: "status", label: "Status", render: r => <StatusChip status={r.status} deleted={!!r.deletedAt} /> },
          { key: "last", label: "Last login", render: r => <DateCell value={r.lastLoginAt} empty={t("Never")} /> },
          { key: "created", label: "Created", render: r => <DateCell value={r.createdAt} /> },
          { key: "updated", label: "Updated", render: r => <DateCell value={L.trash ? r.deletedAt : r.updatedAt} /> },
          { key: "act", label: "Actions", align: "right", render: r => (
            <RowActions deleted={!!r.deletedAt} onEdit={() => setEditing(r)} onRestore={() => ops.restore(r._id)}
              onDelete={() => ops.remove(r._id, r.email, t("Only the login is deleted. The company stays and can be managed by super admins."))}>
              {r.company && <Tooltip title={t("QR code")}><IconButton onClick={() => setQr(r)}><QrCode2 /></IconButton></Tooltip>}
              <Tooltip title={t("Send password reset link")}><IconButton onClick={() => sendReset(r)}><LockReset /></IconButton></Tooltip>
            </RowActions>
          ) },
        ]}
      />
      {creating && <CreateDialog key={preset?._id || "new"} presetCompany={preset} onClose={() => setCreating(false)} onDone={r => { setCreating(false); setResult(r); L.reload(); }} />}
      {editing && <EditDialog key={editing._id} account={editing} onClose={() => setEditing(null)} onDone={r => { setEditing(null); if (r) setResult(r); L.reload(); }} />}
      {result && <ResultDialog r={result} onClose={() => setResult(null)} />}
      <Dialog open={!!qr} onClose={() => setQr(null)} maxWidth="xs" fullWidth>
        <DialogContent sx={{ p: 0 }}>{qr?.company && <QrCard companyId={qr?.company._id} name={qr?.company.name} />}</DialogContent>
        <DialogActions><Button onClick={() => setQr(null)}>{t("Close")}</Button></DialogActions>
      </Dialog>
    </>
  );
}
