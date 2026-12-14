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
        <Box sx={{ flex: 1, px: 1.5, py: 1, borderRadius: 2, bgcolor: "#F0FFF4", color: "#2F855A", fontSize: 14, fontWeight: 600, border: "1px solid #C6F6D5" }}>
          {t("A secure password is generated on save.")}
        </Box>
      ) : (
        <PasswordField label={label || t("Password")} value={value} onChange={e => onChange(e.target.value)} required={required} error={!!error} helperText={error || t("At least 8 characters")} autoComplete="new-password" />
      )}
      <Button variant={generate ? "contained" : "outlined"} color="secondary" startIcon={<AutoFixHigh />} onClick={() => setGenerate(!generate)} sx={{ whiteSpace: "nowrap", height: 40 }}>
        {t(generate ? "Type instead" : "Generate")}
      </Button>
    </Box>
  );
}
