"use client";
import { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Skeleton, TextField } from "@mui/material";
import { Home, Business, Work, Favorite, SaveOutlined } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import FormCard from "@/components/FormCard";
import { api, ApiError, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import type { ScreenTexts } from "@/lib/types";

type Key = keyof ScreenTexts;
type Field = { k: Key; label: string; long?: boolean; help?: string };
type Section = { title: string; subtitle: string; icon: React.ReactNode; tone?: "teal" | "orange"; fields: Field[] };

const SECTIONS: Section[] = [
  {
    title: "Start screen", subtitle: "Texts on the app's home screen.", icon: <Home />, fields: [
      { k: "welcomePill", label: "Badge" },
      { k: "startTitle", label: "Title", help: "\"Abi Azubi\" is shown in the brand colours." },
      { k: "startBody", label: "Description", long: true },
      { k: "startCardTitle", label: "City box title" },
      { k: "startCardSub", label: "City box text", long: true },
      { k: "startSearchBtn", label: "Button text" },
    ],
  },
  { title: "Companies screen", subtitle: "Header of the companies list.", icon: <Business />, fields: [
    { k: "companiesHeadTitle", label: "Title" }, { k: "companiesHeadSub", label: "Description", long: true }] },
  { title: "Jobs screen", subtitle: "Header of the jobs list.", icon: <Work />, fields: [
    { k: "jobsHeadTitle", label: "Title" }, { k: "jobsHeadSub", label: "Description", long: true }] },
  { title: "Favourites screen", subtitle: "Header of the favourites.", icon: <Favorite />, tone: "orange", fields: [
    { k: "favoritesTitle", label: "Title" }, { k: "favoritesSub", label: "Description", long: true }] },
];

export default function ScreenTextsEditor() {
  const { t } = useT();
  const { notify } = useNotify();
  const [v, setV] = useState<ScreenTexts | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});

  useEffect(() => {
    api<ScreenTexts>("/api/settings/screen-texts").then(setV).catch(e => setErr(t(errMsg(e))));
  }, [t]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!v) return;
    setErr(""); setFieldErr({}); setBusy(true);
    try {
      setV(await api<ScreenTexts>("/api/settings/screen-texts", { method: "PUT", body: v }));
      notify(t("Saved"));
    } catch (e) {
      if (e instanceof ApiError && e.details?.length) setFieldErr(Object.fromEntries(e.details.map(d => [d.path, t(d.message)])));
      else setErr(t(errMsg(e)));
    } finally { setBusy(false); }
  };

  const saveBtn = (
    <Button type="submit" variant="contained" disabled={busy || !v} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}>{t("Update")}</Button>
  );

  return (
    <Box component="form" onSubmit={save}>
      <PageHeader title={t("Screen texts")} subtitle={t("Titles and texts of the app's main screens. Shown when the app is in German.")} actions={saveBtn} />
      {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
      {!v ? (!err && <Skeleton variant="rounded" height={420} sx={{ borderRadius: 4 }} />) : (
        <Box sx={{ display: "grid", gap: 3 }}>
          {SECTIONS.map(s => (
            <FormCard key={s.title} title={t(s.title)} subtitle={t(s.subtitle)} icon={s.icon} tone={s.tone}>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2.4 }}>
                {s.fields.map(f => (
                  <TextField key={f.k} label={t(f.label)} value={v[f.k]} fullWidth
                    multiline={f.long} minRows={f.long ? 2 : undefined}
                    sx={f.long ? { gridColumn: { md: "1 / -1" } } : undefined}
                    onChange={e => { setV({ ...v, [f.k]: e.target.value }); if (fieldErr[f.k]) setFieldErr(p => ({ ...p, [f.k]: "" })); }}
                    error={!!fieldErr[f.k]} helperText={fieldErr[f.k] || (f.help ? t(f.help) : undefined)} />
                ))}
              </Box>
            </FormCard>
          ))}
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>{saveBtn}</Box>
        </Box>
      )}
    </Box>
  );
}
