"use client";
import { Box, Switch, Typography } from "@mui/material";
import { useT } from "@/lib/i18n";

export default function StatusSwitch({ value, onChange, hint }: { value: "active" | "inactive"; onChange: (v: "active" | "inactive") => void; hint?: string }) {
  const { t } = useT();
  const on = value === "active";
  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, p: 1.5, borderRadius: 2, bgcolor: "#F7FAFC" }}>
      <Box>
        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{t("Status")}: <Box component="span" sx={{ color: on ? "#2F855A" : "#718096" }}>{t(on ? "Active" : "Inactive")}</Box></Typography>
        {hint && <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{hint}</Typography>}
      </Box>
      <Switch checked={on} onChange={e => onChange(e.target.checked ? "active" : "inactive")} color="success" />
    </Box>
  );
}
