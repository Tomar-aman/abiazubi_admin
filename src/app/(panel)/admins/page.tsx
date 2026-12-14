"use client";
import { useState } from "react";
import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, TextField, Typography, Alert } from "@mui/material";
import { Add } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import ListToolbar from "@/components/ListToolbar";
import StatusChip from "@/components/StatusChip";
import RowActions from "@/components/RowActions";
import StatusSwitch from "@/components/StatusSwitch";
import PasswordInput from "@/components/PasswordInput";
import CopyField from "@/components/CopyField";
import { useList } from "@/components/useList";
import { useRowOps } from "@/components/useRowOps";
import { api, ApiError } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";
import type { User, AdminResult } from "@/lib/types";

export default function AdminsPage() {
  const { t, lang } = useT();
  const { notify } = useNotify();
  const { user: me } = useAuth();
  const L = useList<User>("/api/admins");
  const ops = useRowOps("/api/admins", L.reload);
  const [edit, setEdit] = useState<Partial<User> | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [password, setPassword] = useState("");
  const [generate, setGenerate] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{ email: string; password?: string; emailSent: boolean } | null>(null);

  const open = (x: Partial<User>) => {
    setEdit(x); setName(x.name || ""); setEmail(x.email || ""); setStatus(x.status || "active"); setPassword(""); setGenerate(true); setSendEmail(true); setErrors({});
  };

  const save = async () => {
    setErrors({}); setBusy(true);
    try {
      if (edit?._id) {
        await api(`/api/admins/${edit._id}`, { method: "PATCH", body: { name, email, status } });
        notify(t("Saved"));
      } else {
        const r = await api<AdminResult>("/api/admins", { body: { name, email, generatePassword: generate, password: generate ? undefined : password, sendEmail } });
        setCreated({ email: r.admin.email, password: r.password, emailSent: r.emailSent });
      }
      setEdit(null); L.reload();
    } catch (e) {
      const err = e as ApiError;
      if (err.details) setErrors(Object.fromEntries(err.details.map(d => [d.path, t(d.message)])));
      notify(t(err.message), "error");
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={t("Admins")} subtitle={t("Super admins can manage everything.")} actions={<Button variant="contained" startIcon={<Add />} onClick={() => open({})}>{t("New admin")}</Button>} />
      <DataTable<User>
        {...{ rows: L.data.items, total: L.data.total, page: L.page, limit: L.limit, loading: L.loading, error: L.error }}
        onPage={L.setPage} onLimit={L.setLimit} onRowClick={L.trash ? undefined : r => open(r)}
        toolbar={<ListToolbar search={L.search} setSearch={L.setSearch} status={L.status} setStatus={L.setStatus} trash={L.trash} setTrash={L.setTrash} />}
        cols={[
          { key: "name", label: "Name", render: r => <Box><Typography sx={{ fontWeight: 600, fontSize: 14 }}>{r.name}{r._id === me?._id && <Box component="span" sx={{ color: "text.secondary", fontWeight: 400 }}> ({t("you")})</Box>}</Typography></Box> },
          { key: "email", label: "E-mail", render: r => r.email },
          { key: "status", label: "Status", render: r => <StatusChip status={r.status} deleted={!!r.deletedAt} /> },
          { key: "last", label: "Last login", render: r => <Typography sx={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDate(r.lastLoginAt, lang)}</Typography> },
          { key: "created", label: "Created", render: r => <Typography sx={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDate(r.createdAt, lang)}</Typography> },
          { key: "act", label: "", align: "right", render: r => <RowActions deleted={!!r.deletedAt} onEdit={() => open(r)} onDelete={r._id === me?._id ? undefined : () => ops.remove(r._id, r.name || r.email)} onRestore={() => ops.restore(r._id)} /> },
        ]}
      />
      <Dialog open={!!edit} onClose={() => setEdit(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>{t(edit?._id ? "Edit admin" : "New admin")}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "grid", gap: 2.2, pt: 1 }}>
            <TextField label={t("Name")} required value={name} onChange={e => setName(e.target.value)} error={!!errors.name} helperText={errors.name} />
            <TextField label={t("E-mail")} type="email" required value={email} onChange={e => setEmail(e.target.value)} error={!!errors.email} helperText={errors.email} />
            {edit?._id ? (
              <StatusSwitch value={status} onChange={setStatus} hint={t("Inactive admins cannot log in.")} />
            ) : (
              <>
                <PasswordInput value={password} onChange={setPassword} generate={generate} setGenerate={setGenerate} required error={errors.password} />
                <FormControlLabel control={<Checkbox checked={sendEmail} onChange={e => setSendEmail(e.target.checked)} color="secondary" />} label={t("Send welcome e-mail with login URL and password")} />
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setEdit(null)} color="inherit">{t("Cancel")}</Button>
          <Button variant="contained" onClick={save} disabled={busy}>{t(edit?._id ? "Save changes" : "Create admin")}</Button>
        </DialogActions>
      </Dialog>
      {created && <Dialog open onClose={() => setCreated(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>{t("Admin created")}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "grid", gap: 2, pt: 1 }}>
            {created.emailSent ? <Alert severity="success">{t("The e-mail has been sent to {email}.", { email: created.email })}</Alert> : <Alert severity="warning">{t("No e-mail was sent. Please pass on the details yourself.")}</Alert>}
            <CopyField label={t("E-mail")} value={created.email || ""} />
            {created.password && <CopyField label={t("Password")} value={created.password} mono />}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}><Button variant="contained" onClick={() => setCreated(null)}>{t("Done")}</Button></DialogActions>
      </Dialog>}
    </>
  );
}
