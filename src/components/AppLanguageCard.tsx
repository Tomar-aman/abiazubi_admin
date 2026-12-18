"use client";
import { useEffect, useState } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { Translate, PhoneIphone } from "@mui/icons-material";
import FormCard from "./FormCard";
import { api, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import { BRAND, SURFACE } from "@/theme";

type Lang = "de" | "en" | "device";
const OPTIONS: { value: Lang; label: string; hint: string; flag: string }[] = [
  { value: "de", label: "German", hint: "Always German", flag: "DE" },
  { value: "en", label: "English", hint: "Always English", flag: "EN" },
  { value: "device", label: "Phone language", hint: "English on English phones, otherwise German", flag: "📱" },
];

/** Language of the mobile app. Saved on click; the app picks it up when it is opened or brought to the front. */
export default function AppLanguageCard() {
  const { t } = useT();
  const { notify } = useNotify();
  const [value, setValue] = useState<Lang | null>(null);
  const [busy, setBusy] = useState<Lang | null>(null);

  useEffect(() => { api<{ language: Lang }>("/api/settings/app").then(r => setValue(r.language)).catch(e => notify(t(errMsg(e)), "error")); }, [notify, t]);

  const choose = async (v: Lang) => {
    if (v === value || busy) return;
    setBusy(v);
    try { const r = await api<{ language: Lang }>("/api/settings/app", { method: "PUT", body: { language: v } }); setValue(r.language); notify(t("App language saved")); }
    catch (e) { notify(t(errMsg(e)), "error"); }
    finally { setBusy(null); }
  };

  return (
    <FormCard title={t("App language")} subtitle={t("Language of the mobile app for all users. The app switches when it is opened or brought back to the front.")} icon={<Translate />}>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.5 }}>
        {OPTIONS.map(o => {
          const on = value === o.value;
          return (
            <Box key={o.value} role="radio" aria-checked={on} tabIndex={0} onClick={() => choose(o.value)} onKeyDown={e => (e.key === "Enter" || e.key === " ") && choose(o.value)}
              sx={{
                display: "flex", alignItems: "center", gap: 1.5, p: 1.8, borderRadius: "14px", cursor: value ? "pointer" : "default", userSelect: "none",
                border: `1.5px solid ${on ? BRAND.teal : SURFACE.border}`, bgcolor: on ? BRAND.teal + "0D" : "#FBFCFE", transition: `all .2s ${SURFACE.ease}`,
                "&:hover": { borderColor: on ? BRAND.teal : BRAND.teal + "66" }, opacity: value ? 1 : 0.6,
              }}>
              <Box sx={{ width: 40, height: 40, borderRadius: "11px", display: "grid", placeItems: "center", flexShrink: 0, fontWeight: 800, fontSize: 13,
                bgcolor: on ? BRAND.teal : "#EEF2F6", color: on ? "#fff" : "#5B6676" }}>
                {busy === o.value ? <CircularProgress size={16} color="inherit" /> : o.value === "device" ? <PhoneIphone sx={{ fontSize: 20 }} /> : o.flag}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{t(o.label)}</Typography>
                <Typography sx={{ fontSize: 12, color: "text.secondary", lineHeight: 1.35 }}>{t(o.hint)}</Typography>
              </Box>
            </Box>
          );
        })}
      </Box>
    </FormCard>
  );
}
