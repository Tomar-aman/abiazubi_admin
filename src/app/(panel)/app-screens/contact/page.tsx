"use client";
import { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Skeleton, TextField } from "@mui/material";
import { ContactPhone, Notes, Gavel, SaveOutlined } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import FormCard from "@/components/FormCard";
import RichText from "@/components/RichText";
import { api, ApiError, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import type { ContactPageSettings } from "@/lib/types";

const EMPTY: ContactPageSettings = { heading: "", description: "", boxTitle: "", phone: "", timing: "", email: "", formText: "" };

export default function ContactPageEditor() {
  const { t } = useT();
  const { notify } = useNotify();
  const [v, setV] = useState<ContactPageSettings>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});

  useEffect(() => {
    api<ContactPageSettings>("/api/settings/contact-page")
      .then(r => setV({ ...EMPTY, ...r }))
      .catch(e => setErr(t(errMsg(e))))
      .finally(() => setLoaded(true));
  }, [t]);

  const set = (k: keyof ContactPageSettings) => (val: string) => {
    setV(p => ({ ...p, [k]: val }));
    if (fieldErr[k]) setFieldErr(p => ({ ...p, [k]: "" }));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setFieldErr({});
    setBusy(true);
    try {
      const r = await api<ContactPageSettings>("/api/settings/contact-page", { method: "PUT", body: v });
      setV(r); notify(t("Saved"));
    } catch (e) {
      if (e instanceof ApiError && e.details?.length) setFieldErr(Object.fromEntries(e.details.map(d => [d.path, t(d.message)])));
      else setErr(t(errMsg(e)));
    } finally { setBusy(false); }
  };

  const field = (k: keyof ContactPageSettings, label: string, extra: Record<string, unknown> = {}) => (
    <TextField label={t(label)} value={v[k]} onChange={e => set(k)(e.target.value)} error={!!fieldErr[k]} helperText={fieldErr[k] || undefined} fullWidth {...extra} />
  );

  if (!loaded) return (<><PageHeader title={t("Contact page")} /><Skeleton variant="rounded" height={420} sx={{ borderRadius: 4 }} /></>);

  return (
    <Box component="form" onSubmit={save}>
      <PageHeader title={t("Contact page")} subtitle={t("Texts and contact details shown on the public contact page.")}
        actions={<Button type="submit" variant="contained" disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}>{t("Update")}</Button>} />
      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
      <Box sx={{ display: "grid", gap: 3 }}>
        <FormCard title={t("Contact details")} subtitle={t("Heading of the page and the contact box next to the form.")} icon={<ContactPhone />}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.4 }}>
            {field("heading", "Page heading", { required: true, placeholder: "Kontakt" })}
            {field("boxTitle", "Contact box title", { placeholder: "Kontaktieren Sie uns gerne:" })}
            {field("phone", "Phone number", { placeholder: "06131 / 48 949 50" })}
            {field("timing", "Timing", { placeholder: "Mo. - Fr. 9:00 bis 17:00 Uhr" })}
            {field("email", "E-mail", { type: "email", placeholder: "info@example.com", helperText: fieldErr.email || t("New queries are also sent to this address.") })}
          </Box>
        </FormCard>
        <FormCard title={t("Page description")} subtitle={t("Shown under the heading.")} icon={<Notes />}>
          <RichText value={v.description} onChange={set("description")} />
        </FormCard>
        <FormCard title={t("Form text (below the form)")} subtitle={t("Privacy notice next to the consent checkbox. Add the link to your privacy policy here.")} icon={<Gavel />} tone="orange"
          footer={<>
            <Box sx={{ flex: 1 }} />
            <Button type="submit" variant="contained" disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}>{t("Update")}</Button>
          </>}>
          <RichText value={v.formText} onChange={set("formText")} />
        </FormCard>
      </Box>
    </Box>
  );
}
