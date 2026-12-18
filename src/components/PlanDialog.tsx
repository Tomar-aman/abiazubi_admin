"use client";
import { useState } from "react";
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, InputAdornment, Switch, TextField } from "@mui/material";
import StatusSwitch from "./StatusSwitch";
import { api, ApiError, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import type { PricingPlan } from "@/lib/types";

type Form = { name: string; description: string; price: string; period: string; features: string; buttonText: string; buttonUrl: string; highlighted: boolean; order: string; status: "active" | "inactive" };

const toForm = (p: Partial<PricingPlan>): Form => ({
  name: p.name || "", description: p.description || "", price: p.price !== undefined ? String(p.price).replace(".", ",") : "",
  period: p.period ?? "Monat", features: (p.features || []).join("\n"), buttonText: p.buttonText || "", buttonUrl: p.buttonUrl || "",
  highlighted: !!p.highlighted, order: p.order !== undefined ? String(p.order) : "", status: p.status || "active",
});

/** Create / edit a pricing plan. Features are entered one per line. */
export default function PlanDialog({ plan, onClose, onSaved }: { plan: Partial<PricingPlan>; onClose: () => void; onSaved: () => void }) {
  const { t } = useT();
  const { notify } = useNotify();
  const [f, setF] = useState<Form>(() => toForm(plan));
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Form) => (v: string | boolean) => { setF(p => ({ ...p, [k]: v })); setErrs(e => ({ ...e, [k]: "" })); };

  const save = async () => {
    setErr("");
    const e: Record<string, string> = {};
    const price = Number(f.price.replace(",", "."));
    if (!f.name.trim()) e.name = t("Name is required");
    if (!f.price.trim() || Number.isNaN(price) || price < 0) e.price = t("Invalid price");
    if (f.order.trim() && !/^\d+$/.test(f.order.trim())) e.order = t("Whole number");
    if (Object.keys(e).length) return setErrs(e);
    const body = {
      name: f.name, description: f.description, price, period: f.period, buttonText: f.buttonText, buttonUrl: f.buttonUrl.trim(),
      features: f.features.split("\n").map(s => s.trim()).filter(Boolean), highlighted: f.highlighted, status: f.status,
      ...(f.order.trim() ? { order: Number(f.order) } : {}),
    };
    setBusy(true);
    try {
      await api(plan._id ? `/api/pricing/plans/${plan._id}` : "/api/pricing/plans", { method: plan._id ? "PATCH" : "POST", body });
      notify(t("Saved")); onSaved();
    } catch (x) {
      if (x instanceof ApiError && x.details?.length) setErrs(Object.fromEntries(x.details.map(d => [d.path.split(".")[0], t(d.message)])));
      else setErr(t(errMsg(x)));
    } finally { setBusy(false); }
  };

  const tf = (k: keyof Form, label: string, extra: Record<string, unknown> = {}) => (
    <TextField label={t(label)} value={f[k] as string} onChange={e => set(k)(e.target.value)} error={!!errs[k]} helperText={errs[k] || (extra.helperText as string)} fullWidth {...extra} />
  );

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{t(plan._id ? "Edit plan" : "Add plan")}</DialogTitle>
      <DialogContent dividers sx={{ display: "grid", gap: 2.2 }}>
        {err && <Alert severity="error">{err}</Alert>}
        {tf("name", "Name", { required: true, placeholder: "Basic", autoFocus: true })}
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
          {tf("price", "Price", { required: true, placeholder: "39", slotProps: { input: { endAdornment: <InputAdornment position="end">€</InputAdornment> } } })}
          {tf("period", "Per", { placeholder: "Monat", helperText: t("Shown as “€ / Monat”") })}
        </Box>
        {tf("description", "Short description", { placeholder: "Perfekt für aufstrebende Unternehmen" })}
        {tf("features", "Features", { multiline: true, minRows: 5, helperText: t("One feature per line.") })}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
          {tf("buttonText", "Button text", { placeholder: "Jetzt Basic-Tarif starten" })}
          {tf("buttonUrl", "Button link (optional)", { placeholder: "https://…", helperText: t("Empty: the button opens the contact form.") })}
        </Box>
        <Box sx={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 2, alignItems: "center" }}>
          {tf("order", "Order", { placeholder: "1" })}
          <FormControlLabel control={<Switch checked={f.highlighted} onChange={e => set("highlighted")(e.target.checked)} color="secondary" />} label={t("Highlight as recommended")} />
        </Box>
        <StatusSwitch value={f.status} onChange={v => set("status")(v)} hint={t("Inactive plans are hidden in the app.")} />
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit">{t("Cancel")}</Button>
        <Button variant="contained" onClick={save} disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}>{t("Save")}</Button>
      </DialogActions>
    </Dialog>
  );
}
