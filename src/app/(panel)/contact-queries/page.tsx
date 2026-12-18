"use client";
import { useEffect, useState } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, TextField, Tooltip, Typography } from "@mui/material";
import { MailOutlined, PhoneOutlined, BusinessOutlined, MarkEmailRead, MarkEmailUnread, VisibilityOutlined, Close, Reply } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import ListToolbar from "@/components/ListToolbar";
import RowActions from "@/components/RowActions";
import DateCell from "@/components/DateCell";
import { useList } from "@/components/useList";
import { useRowOps } from "@/components/useRowOps";
import { api, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import { BRAND, SURFACE } from "@/theme";
import type { ContactQuery } from "@/lib/types";

const ENDPOINT = "/api/contact-queries";
const changed = () => window.dispatchEvent(new Event("ur:queries")); // refreshes the sidebar badge

function QueryStatus({ q }: { q: ContactQuery }) {
  const { t } = useT();
  const isNew = q.status === "new" && !q.deletedAt;
  const c = q.deletedAt ? { bg: "rgba(229,72,77,0.09)", fg: "#C2373C", dot: "#E5484D" }
    : isNew ? { bg: `${BRAND.orange}17`, fg: BRAND.orangeDark, dot: BRAND.orange } : { bg: "#F1F4F8", fg: "#5B6676", dot: "#A0AAB8" };
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.8, px: 1.2, py: 0.45, borderRadius: 99, bgcolor: c.bg, color: c.fg, fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap" }}>
      <Box component="span" sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: c.dot }} />
      {t(q.deletedAt ? "Deleted" : isNew ? "New" : "Read")}
    </Box>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", py: 1 }}>
      <Box sx={{ width: 38, height: 38, borderRadius: "10px", display: "grid", placeItems: "center", bgcolor: BRAND.tealTint, color: BRAND.tealDark, flexShrink: 0, "& svg": { fontSize: 19 } }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: "#8A94A6" }}>{label}</Typography>
        <Typography sx={{ fontSize: 14, fontWeight: 600, wordBreak: "break-word" }}>{children}</Typography>
      </Box>
    </Box>
  );
}

function QueryDialog({ q, onClose, onToggle }: { q: ContactQuery; onClose: () => void; onToggle: (q: ContactQuery) => void }) {
  const { t, lang } = useT();
  const when = new Date(q.createdAt).toLocaleString(lang === "de" ? "de-DE" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1.5, pr: 1.5 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 18 }} noWrap>{q.company}</Typography>
          <Typography sx={{ fontSize: 12.5, color: "text.secondary" }}>{t("Received")}: {when}</Typography>
        </Box>
        <QueryStatus q={q} />
        <IconButton onClick={onClose}><Close /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Row icon={<BusinessOutlined />} label={t("Company")}>{q.company}</Row>
        <Row icon={<MailOutlined />} label={t("E-mail")}><a href={`mailto:${q.email}`} style={{ color: BRAND.tealDark }}>{q.email}</a></Row>
        <Row icon={<PhoneOutlined />} label={t("Phone number")}><a href={`tel:${q.phone.replace(/[^0-9+]/g, "")}`} style={{ color: BRAND.tealDark }}>{q.phone}</a></Row>
        <Typography sx={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: "#8A94A6", mt: 2, mb: 1 }}>{t("Description")}</Typography>
        <Box sx={{ p: 2, borderRadius: "12px", bgcolor: "#FAFBFD", border: `1px solid ${SURFACE.border}`, whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 14, lineHeight: 1.6, color: q.description ? "text.primary" : "text.secondary" }}>
          {q.description || t("No description")}
        </Box>
        <Typography sx={{ fontSize: 12, color: "text.secondary", mt: 1.5 }}>✓ {t("Privacy notice accepted")}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        {!q.deletedAt && (
          <Button color="inherit" onClick={() => onToggle(q)} startIcon={q.status === "new" ? <MarkEmailRead /> : <MarkEmailUnread />}>
            {t(q.status === "new" ? "Mark as read" : "Mark as unread")}
          </Button>
        )}
        <Box sx={{ flex: 1 }} />
        <Button variant="contained" component="a" href={`mailto:${q.email}?subject=${encodeURIComponent("Ihre Anfrage – " + q.company)}`} startIcon={<Reply />}>{t("Reply by e-mail")}</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function ContactQueriesPage() {
  const { t } = useT();
  const { notify } = useNotify();
  const [state, setState] = useState("");
  const L = useList<ContactQuery>(ENDPOINT, { status: state });
  const reload = () => { L.reload(); changed(); };
  const ops = useRowOps(ENDPOINT, reload);
  const [open, setOpen] = useState<ContactQuery | null>(null);

  const setStatus = async (q: ContactQuery, status: "new" | "read", silent = false) => {
    try {
      const r = await api<ContactQuery>(`${ENDPOINT}/${q._id}`, { method: "PATCH", body: { status } });
      setOpen(o => (o && o._id === r._id ? r : o));
      if (!silent) notify(t(status === "read" ? "Marked as read" : "Marked as unread"));
      reload();
    } catch (e) { notify(t(errMsg(e)), "error"); }
  };
  const view = (q: ContactQuery) => {
    setOpen(q);
    if (q.status === "new" && !q.deletedAt) setStatus(q, "read", true); // opening marks it as read
  };

  // ?id=<query id> – link from the notification e-mail
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) return;
    api<ContactQuery>(`${ENDPOINT}/${id}`).then(q => { view(q); window.history.replaceState(null, "", "/contact-queries"); }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unread = (L.data as { unread?: number }).unread ?? 0;

  return (
    <>
      <PageHeader title={t("Queries")}
        subtitle={unread ? t("{n} unread queries from the contact form.", { n: unread }) : t("Queries sent through the contact form.")} />
      <DataTable<ContactQuery>
        {...{ rows: L.data.items, total: L.data.total, page: L.page, limit: L.limit, loading: L.loading, error: L.error }}
        onPage={L.setPage} onLimit={L.setLimit}
        onRowClick={view}
        empty={t("No queries yet")}
        toolbar={
          <ListToolbar search={L.search} setSearch={L.setSearch} trash={L.trash} setTrash={L.setTrash} placeholder={t("Search company, e-mail or phone …")}>
            <TextField select value={state} onChange={e => setState(e.target.value)} sx={{ width: 170 }}
              slotProps={{ select: { displayEmpty: true, renderValue: v => <Box component="span" sx={{ color: v ? "text.primary" : "#8A94A6" }}>{v ? t(v === "new" ? "New" : "Read") : t("All statuses")}</Box> } }}>
              <MenuItem value="">{t("All statuses")}</MenuItem>
              <MenuItem value="new">{t("New")}</MenuItem>
              <MenuItem value="read">{t("Read")}</MenuItem>
            </TextField>
          </ListToolbar>
        }
        cols={[
          { key: "company", label: "Company", render: r => (
            <Box sx={{ minWidth: 0, maxWidth: 320 }}>
              <Typography sx={{ fontWeight: r.status === "new" ? 700 : 500, fontSize: 14 }} noWrap>{r.company}</Typography>
              {r.description && <Typography sx={{ fontSize: 12.5, color: "text.secondary" }} noWrap>{r.description}</Typography>}
            </Box>
          ) },
          { key: "email", label: "E-mail", render: r => <Typography sx={{ fontSize: 13 }} noWrap>{r.email}</Typography> },
          { key: "phone", label: "Phone number", render: r => <Typography sx={{ fontSize: 13, whiteSpace: "nowrap" }}>{r.phone}</Typography> },
          { key: "status", label: "Status", render: r => <QueryStatus q={r} /> },
          { key: "created", label: "Received", render: r => <DateCell value={L.trash ? r.deletedAt : r.createdAt} /> },
          { key: "act", label: "Actions", align: "right", render: r => (
            <RowActions deleted={!!r.deletedAt} onDelete={() => ops.remove(r._id, r.company)} onRestore={() => ops.restore(r._id)}>
              <Tooltip title={t("View")}><IconButton onClick={() => view(r)}><VisibilityOutlined /></IconButton></Tooltip>
              <Tooltip title={t(r.status === "new" ? "Mark as read" : "Mark as unread")}>
                <IconButton onClick={() => setStatus(r, r.status === "new" ? "read" : "new")}>{r.status === "new" ? <MarkEmailRead /> : <MarkEmailUnread />}</IconButton>
              </Tooltip>
            </RowActions>
          ) },
        ]}
      />
      {open && <QueryDialog q={open} onClose={() => setOpen(null)} onToggle={q => setStatus(q, q.status === "new" ? "read" : "new")} />}
    </>
  );
}
