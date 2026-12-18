"use client";
import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, Chip, CircularProgress, IconButton, Paper, Skeleton, TextField, Tooltip, Typography } from "@mui/material";
import { Add, CheckCircleOutlined, DeleteOutlined, EditOutlined, SaveOutlined, Sell, Star } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import FormCard from "@/components/FormCard";
import RichText from "@/components/RichText";
import StatusChip from "@/components/StatusChip";
import PlanDialog from "@/components/PlanDialog";
import { api, ApiError, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import { BRAND, SURFACE } from "@/theme";
import type { PricingPageSettings, PricingPlan } from "@/lib/types";

const fmtPrice = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

function PageTexts() {
  const { t } = useT();
  const { notify } = useNotify();
  const [v, setV] = useState<PricingPageSettings | null>(null);
  const [err, setErr] = useState("");
  const [headErr, setHeadErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<PricingPageSettings>("/api/pricing/page").then(setV).catch(e => setErr(t(errMsg(e)))); }, [t]);
  const save = async () => {
    if (!v) return;
    setErr(""); setHeadErr("");
    if (!v.heading.trim()) return setHeadErr(t("Page heading is required"));
    setBusy(true);
    try { setV(await api<PricingPageSettings>("/api/pricing/page", { method: "PUT", body: v })); notify(t("Saved")); }
    catch (e) { if (e instanceof ApiError && e.details?.length) setHeadErr(t(e.details[0].message)); else setErr(t(errMsg(e))); }
    finally { setBusy(false); }
  };
  return (
    <FormCard title={t("Pricing page")} subtitle={t("Heading and description shown above the plans.")} icon={<Sell />}
      footer={<><Box sx={{ flex: 1 }} /><Button variant="contained" onClick={save} disabled={busy || !v} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}>{t("Update")}</Button></>}>
      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
      {!v ? <Skeleton variant="rounded" height={260} /> : (
        <Box sx={{ display: "grid", gap: 2.4 }}>
          <TextField label={t("Pricing page heading")} value={v.heading} onChange={e => { setV({ ...v, heading: e.target.value }); setHeadErr(""); }} error={!!headErr} helperText={headErr || undefined} required />
          <Box>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "text.secondary", mb: 0.8 }}>{t("Pricing page description")}</Typography>
            <RichText value={v.description} onChange={d => setV(p => (p ? { ...p, description: d } : p))} />
          </Box>
        </Box>
      )}
    </FormCard>
  );
}

function PlanCard({ p, onEdit, onDelete }: { p: PricingPlan; onEdit: () => void; onDelete: () => void }) {
  const { t } = useT();
  return (
    <Paper onClick={onEdit} sx={{
      p: 2.5, cursor: "pointer", border: `1px solid ${p.highlighted ? BRAND.teal + "66" : SURFACE.border}`, boxShadow: SURFACE.shadow,
      opacity: p.status === "active" ? 1 : 0.65, display: "flex", flexDirection: "column", transition: `box-shadow .2s ${SURFACE.ease}`, "&:hover": { boxShadow: SURFACE.shadowHover },
    }}>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Typography sx={{ fontWeight: 800, fontSize: 18 }}>{p.name}</Typography>
            {p.highlighted && <Chip size="small" icon={<Star sx={{ fontSize: "14px !important" }} />} label={t("Recommended")} sx={{ height: 22, fontSize: 11, bgcolor: BRAND.tealTint, color: BRAND.tealDark }} />}
          </Box>
          <Typography sx={{ fontWeight: 700, fontSize: 17, color: BRAND.teal, mt: 0.3 }}>{fmtPrice(p.price)} € {p.period ? `/ ${p.period}` : ""}</Typography>
        </Box>
        <Box onClick={e => e.stopPropagation()} sx={{ display: "flex", gap: 0.5 }}>
          <Tooltip title={t("Edit")}><IconButton size="small" onClick={onEdit}><EditOutlined fontSize="small" /></IconButton></Tooltip>
          <Tooltip title={t("Delete")}><IconButton size="small" onClick={onDelete} sx={{ "&:hover": { color: "#E5484D" } }}><DeleteOutlined fontSize="small" /></IconButton></Tooltip>
        </Box>
      </Box>
      {p.description && <Typography sx={{ fontSize: 13.5, color: "text.secondary", mt: 1 }}>{p.description}</Typography>}
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, mt: 1.5, display: "grid", gap: 0.8, flex: 1 }}>
        {p.features.map((f, i) => (
          <Box component="li" key={i} sx={{ display: "flex", gap: 1, fontSize: 13.5, lineHeight: 1.45 }}>
            <CheckCircleOutlined sx={{ fontSize: 17, color: BRAND.teal, mt: "1px" }} />{f}
          </Box>
        ))}
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2, pt: 1.5, borderTop: `1px solid ${SURFACE.border}` }}>
        <Typography sx={{ fontSize: 12, color: "text.secondary", flex: 1 }}>{t("Order")}: {p.order}</Typography>
        <StatusChip status={p.status} />
      </Box>
    </Paper>
  );
}

export default function PricingAdminPage() {
  const { t } = useT();
  const { notify, confirm } = useNotify();
  const [plans, setPlans] = useState<PricingPlan[] | null>(null);
  const [err, setErr] = useState("");
  const [edit, setEdit] = useState<Partial<PricingPlan> | null>(null);
  const load = useCallback(() => {
    api<{ items: PricingPlan[] }>("/api/pricing/plans").then(r => { setPlans(r.items); setErr(""); }).catch(e => setErr(errMsg(e)));
  }, []);
  useEffect(() => { load(); }, [load]);

  const remove = async (p: PricingPlan) => {
    if (!(await confirm({ title: t("Delete “{name}”?", { name: p.name }), message: t("The plan is removed permanently."), confirmText: t("Delete"), danger: true }))) return;
    try { await api(`/api/pricing/plans/${p._id}`, { method: "DELETE" }); notify(t("Deleted")); load(); }
    catch (e) { notify(t(errMsg(e)), "error"); }
  };

  return (
    <>
      <PageHeader title={t("Pricing")} subtitle={t("Pricing page and plans shown in the app.")} />
      <PageTexts />
      <Box sx={{ display: "flex", alignItems: "center", mt: 4, mb: 2 }}>
        <Typography variant="h5" sx={{ flex: 1, fontWeight: 700, fontSize: 20 }}>{t("Plans")}</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setEdit({})}>{t("Add plan")}</Button>
      </Box>
      {err && <Alert severity="error" sx={{ mb: 2 }}>{t(err)}</Alert>}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }, gap: 2.5, alignItems: "stretch" }}>
        {!plans && [0, 1, 2].map(i => <Skeleton key={i} variant="rounded" height={260} sx={{ borderRadius: 4 }} />)}
        {plans?.map(p => <PlanCard key={p._id} p={p} onEdit={() => setEdit(p)} onDelete={() => remove(p)} />)}
      </Box>
      {plans && !plans.length && (
        <Paper sx={{ p: 5, textAlign: "center", border: `1px dashed ${SURFACE.border}`, boxShadow: "none" }}>
          <Typography sx={{ fontWeight: 600 }}>{t("No plans yet")}</Typography>
          <Typography sx={{ fontSize: 13, color: "text.secondary", mt: 0.5 }}>{t("Add the first plan with “Add plan”.")}</Typography>
        </Paper>
      )}
      {edit && <PlanDialog plan={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
    </>
  );
}
