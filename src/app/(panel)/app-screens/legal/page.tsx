"use client";
import { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Skeleton, Tab, Tabs, TextField, Typography } from "@mui/material";
import { Gavel, SaveOutlined } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import FormCard from "@/components/FormCard";
import RichText from "@/components/RichText";
import { api, ApiError, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import type { LegalPage } from "@/lib/types";

const PAGES = [
  { slug: "privacy", label: "Privacy & terms" },
  { slug: "imprint", label: "Imprint" },
] as const;

function LegalEditor({ slug }: { slug: string }) {
  const { t, lang } = useT();
  const { notify } = useNotify();
  const [v, setV] = useState<LegalPage | null>(null);
  const [err, setErr] = useState("");
  const [titleErr, setTitleErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<LegalPage>(`/api/settings/legal/${slug}`).then(setV).catch(e => setErr(t(errMsg(e)))); }, [slug, t]);

  const save = async () => {
    if (!v) return;
    setErr(""); setTitleErr("");
    if (!v.title.trim()) return setTitleErr(t("Title is required"));
    setBusy(true);
    try { setV(await api<LegalPage>(`/api/settings/legal/${slug}`, { method: "PUT", body: { title: v.title, content: v.content } })); notify(t("Saved")); }
    catch (e) { if (e instanceof ApiError && e.details?.length) setTitleErr(t(e.details[0].message)); else setErr(t(errMsg(e))); }
    finally { setBusy(false); }
  };

  const updated = v?.updatedAt ? new Date(v.updatedAt).toLocaleString(lang === "de" ? "de-DE" : "en-GB", { dateStyle: "medium", timeStyle: "short" }) : "";
  return (
    <FormCard title={t(PAGES.find(p => p.slug === slug)!.label)} subtitle={t("Shown in the app under “More”.")} icon={<Gavel />}
      footer={<>
        <Typography sx={{ fontSize: 12.5, color: "text.secondary", flex: 1 }}>{updated ? `${t("Last updated")}: ${updated}` : t("Not saved yet")}</Typography>
        <Button variant="contained" onClick={save} disabled={busy || !v} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}>{t("Update")}</Button>
      </>}>
      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
      {!v ? <Skeleton variant="rounded" height={320} /> : (
        <Box sx={{ display: "grid", gap: 2.4 }}>
          <TextField label={t("Title")} value={v.title} onChange={e => { setV({ ...v, title: e.target.value }); setTitleErr(""); }} error={!!titleErr} helperText={titleErr || undefined} required />
          <Box>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "text.secondary", mb: 0.8 }}>{t("Content")}</Typography>
            <RichText value={v.content} onChange={c => setV(p => (p ? { ...p, content: c } : p))} />
          </Box>
        </Box>
      )}
    </FormCard>
  );
}

export default function LegalPagesAdmin() {
  const { t } = useT();
  const [tab, setTab] = useState(0);
  return (
    <>
      <PageHeader title={t("Legal pages")} subtitle={t("Privacy policy, terms and imprint shown in the app.")} />
      <Tabs value={tab} onChange={(_, v) => setTab(v)} textColor="secondary" indicatorColor="secondary" sx={{ mb: 2.5 }}>
        {PAGES.map(p => <Tab key={p.slug} label={t(p.label)} sx={{ fontWeight: 600, textTransform: "none" }} />)}
      </Tabs>
      <LegalEditor key={PAGES[tab].slug} slug={PAGES[tab].slug} />
    </>
  );
}
