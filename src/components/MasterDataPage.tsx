"use client";
import { useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Box, Typography } from "@mui/material";
import { Add } from "@mui/icons-material";
import PageHeader from "./PageHeader";
import DataTable from "./DataTable";
import ListToolbar from "./ListToolbar";
import StatusChip from "./StatusChip";
import RowActions from "./RowActions";
import StatusSwitch from "./StatusSwitch";
import { useList } from "./useList";
import { useRowOps } from "./useRowOps";
import { api, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";
import type { MasterData } from "@/lib/types";

/** Shared page for job types, industries and cities. */
export default function MasterDataPage({ endpoint, title, subtitle, singular, usageLabel }: { endpoint: string; title: string; subtitle: string; singular: string; usageLabel: string }) {
  const { t, lang } = useT();
  const { notify } = useNotify();
  const L = useList<MasterData>(endpoint);
  const ops = useRowOps(endpoint, L.reload);
  const [edit, setEdit] = useState<Partial<MasterData> | null>(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const open = (x: Partial<MasterData>) => { setEdit(x); setName(x.name || ""); setStatus(x.status || "active"); setErr(""); };

  const save = async () => {
    if (!name.trim()) return setErr(t("Name is required"));
    setBusy(true);
    try {
      await api(edit?._id ? `${endpoint}/${edit._id}` : endpoint, { method: edit?._id ? "PATCH" : "POST", body: { name, status } });
      notify(t("Saved")); setEdit(null); L.reload();
    } catch (e) { setErr(t(errMsg(e))); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={t(title)} subtitle={t(subtitle)} actions={<Button variant="contained" startIcon={<Add />} onClick={() => open({})}>{t("Add")}</Button>} />
      <DataTable<MasterData>
        {...{ rows: L.data.items, total: L.data.total, page: L.page, limit: L.limit, loading: L.loading, error: L.error }}
        onPage={L.setPage} onLimit={L.setLimit} onRowClick={L.trash ? undefined : r => open(r)}
        toolbar={<ListToolbar search={L.search} setSearch={L.setSearch} status={L.status} setStatus={L.setStatus} trash={L.trash} setTrash={L.setTrash} />}
        cols={[
          { key: "name", label: "Name", render: r => <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{r.name}</Typography> },
          { key: "usage", label: usageLabel, render: r => r.usage ?? 0, align: "center" },
          { key: "status", label: "Status", render: r => <StatusChip status={r.status} deleted={!!r.deletedAt} /> },
          { key: "created", label: "Created", render: r => <Typography sx={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDate(r.createdAt, lang)}</Typography> },
          { key: "updated", label: "Updated", render: r => <Typography sx={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDate(L.trash ? r.deletedAt : r.updatedAt, lang)}</Typography> },
          { key: "act", label: "", align: "right", render: r => <RowActions deleted={!!r.deletedAt} onEdit={() => open(r)} onDelete={() => ops.remove(r._id, r.name)} onRestore={() => ops.restore(r._id)} /> },
        ]}
      />
      <Dialog open={!!edit} onClose={() => setEdit(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>{t(edit?._id ? "Edit {x}" : "Add {x}", { x: t(singular) })}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={e => { e.preventDefault(); save(); }} sx={{ display: "grid", gap: 2.2, pt: 1 }}>
            <TextField label={t("Name")} value={name} onChange={e => setName(e.target.value)} required autoFocus error={!!err} helperText={err} />
            <StatusSwitch value={status} onChange={setStatus} hint={t("Inactive entries are hidden in dropdowns and in the app.")} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setEdit(null)} color="inherit">{t("Cancel")}</Button>
          <Button variant="contained" onClick={save} disabled={busy}>{t("Save")}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
