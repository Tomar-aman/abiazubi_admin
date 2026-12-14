"use client";
import { Box, Button } from "@mui/material";
import { AutoFixHigh } from "@mui/icons-material";
import PasswordField from "./PasswordField";
import { useT } from "@/lib/i18n";

/** Password typed by the admin, or "Generate" (the server creates it and shows it once). */
export default function PasswordInput({ value, onChange, generate, setGenerate, required, label, error }: {
  value: string; onChange: (v: string) => void; generate: boolean; setGenerate: (b: boolean) => void; required?: boolean; label?: string; error?: string;
}) {
  const { t } = useT();
  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
      {generate ? (
        <Box sx={{ flex: 1, px: 1.75, minHeight: 44, display: "flex", alignItems: "center", borderRadius: "12px", bgcolor: "rgba(34,160,107,0.07)", color: "#17804F", fontSize: 14, fontWeight: 600, border: "1px solid rgba(34,160,107,0.22)" }}>
          {t("A secure password is generated on save.")}
        </Box>
      ) : (
        <PasswordField label={label || t("Password")} value={value} onChange={e => onChange(e.target.value)} required={required} error={!!error} helperText={error || t("At least 8 characters")} autoComplete="new-password" />
      )}
      <Button variant={generate ? "contained" : "outlined"} color="secondary" startIcon={<AutoFixHigh />} onClick={() => setGenerate(!generate)} sx={{ whiteSpace: "nowrap", height: 44, flexShrink: 0 }}>
        {t(generate ? "Type instead" : "Generate")}
      </Button>
    </Box>
  );
}
