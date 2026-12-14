"use client";
import { useState } from "react";
import DateCell from "./DateCell";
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
import type { MasterData } from "@/lib/types";

/** Shared page for job types, industries and cities. */
export default function MasterDataPage({ endpoint, title, subtitle, singular, usageLabel, withZip }: { endpoint: string; title: string; subtitle: string; singular: string; usageLabel: string; withZip?: boolean }) {
  const { t } = useT();
  const { notify } = useNotify();
  const L = useList<MasterData>(endpoint);
  const ops = useRowOps(endpoint, L.reload);
  const [edit, setEdit] = useState<Partial<MasterData> | null>(null);
  const [name, setName] = useState("");
  const [zip, setZip] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [err, setErr] = useState("");
  const [zipErr, setZipErr] = useState("");
  const [busy, setBusy] = useState(false);

  const open = (x: Partial<MasterData>) => { setEdit(x); setName(x.name || ""); setZip(x.zip || ""); setStatus(x.status || "active"); setErr(""); setZipErr(""); };

  const save = async () => {
    setErr(""); setZipErr("");
    if (!name.trim()) return setErr(t("Name is required"));
    if (withZip && !/^[0-9A-Za-z -]{0,10}$/.test(zip.trim())) return setZipErr(t("Invalid ZIP code"));
    setBusy(true);
    try {
      await api(edit?._id ? `${endpoint}/${edit._id}` : endpoint, { method: edit?._id ? "PATCH" : "POST", body: withZip ? { name, zip: zip.trim(), status } : { name, status } });
      notify(t("Saved")); setEdit(null); L.reload();
    } catch (e) {
      const m = t(errMsg(e));
      if (withZip && /ZIP/i.test(errMsg(e))) setZipErr(m); else setErr(m);
    }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={t(title)} subtitle={t(subtitle)} actions={<Button variant="contained" startIcon={<Add />} onClick={() => open({})}>{t("Add")}</Button>} />
      <DataTable<MasterData>
        {...{ rows: L.data.items, total: L.data.total, page: L.page, limit: L.limit, loading: L.loading, error: L.error }}
        onPage={L.setPage} onLimit={L.setLimit} onRowClick={L.trash ? undefined : r => open(r)}
        toolbar={<ListToolbar search={L.search} setSearch={L.setSearch} status={L.status} setStatus={L.setStatus} trash={L.trash} setTrash={L.setTrash} placeholder={withZip ? t("Search name or ZIP code …") : undefined} />}
        cols={[
          { key: "name", label: "Name", render: r => <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{r.name}</Typography> },
          ...(withZip ? [{ key: "zip", label: "ZIP code", render: (r: MasterData) => r.zip
            ? <Box component="span" sx={{ px: 1.1, py: 0.4, borderRadius: "8px", bgcolor: "#F3F6F9", border: "1px solid #E9EDF3", fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums", letterSpacing: 0.3 }}>{r.zip}</Box>
            : <Typography sx={{ fontSize: 13, color: "#A0AAB8" }}>–</Typography> }] : []),
          { key: "usage", label: usageLabel, render: r => r.usage ?? 0, align: "center" },
          { key: "status", label: "Status", render: r => <StatusChip status={r.status} deleted={!!r.deletedAt} /> },
          { key: "created", label: "Created", render: r => <DateCell value={r.createdAt} /> },
          { key: "updated", label: "Updated", render: r => <DateCell value={L.trash ? r.deletedAt : r.updatedAt} /> },
          { key: "act", label: "Actions", align: "right", render: r => <RowActions deleted={!!r.deletedAt} onEdit={() => open(r)} onDelete={() => ops.remove(r._id, r.name)} onRestore={() => ops.restore(r._id)} /> },
        ]}
      />
      <Dialog open={!!edit} onClose={() => setEdit(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>{t(edit?._id ? "Edit {x}" : "Add {x}", { x: t(singular) })}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={e => { e.preventDefault(); save(); }} sx={{ display: "grid", gap: 2.2, pt: 1 }}>
            <TextField label={t("Name")} value={name} onChange={e => setName(e.target.value)} required autoFocus error={!!err} helperText={err} />
            {withZip && (
              <TextField label={t("ZIP code")} value={zip} onChange={e => setZip(e.target.value)} error={!!zipErr} helperText={zipErr || t("e.g. 04109")}
                slotProps={{ htmlInput: { maxLength: 10, inputMode: "numeric" } }} />
            )}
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
