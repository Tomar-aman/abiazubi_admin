"use client";
import { Box, InputAdornment, MenuItem, TextField, FormControlLabel, Switch } from "@mui/material";
import { Search } from "@mui/icons-material";
import { useT } from "@/lib/i18n";

export default function ListToolbar(p: {
  search: string; setSearch: (s: string) => void; status?: string; setStatus?: (s: string) => void;
  trash?: boolean; setTrash?: (b: boolean) => void; children?: React.ReactNode; placeholder?: string;
}) {
  const { t } = useT();
  return (
    <Box sx={{ display: "flex", gap: 1.5, p: 2, flexWrap: "wrap", alignItems: "center", borderBottom: "1px solid #E2E8F0" }}>
      <TextField
        placeholder={p.placeholder || t("Search …")} value={p.search} onChange={e => p.setSearch(e.target.value)} sx={{ maxWidth: 320 }}
        slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> } }}
      />
      {p.setStatus && (
        <TextField select label={t("Status")} value={p.status} onChange={e => p.setStatus!(e.target.value)} sx={{ width: 160 }}>
          <MenuItem value="">{t("All")}</MenuItem>
          <MenuItem value="active">{t("Active")}</MenuItem>
          <MenuItem value="inactive">{t("Inactive")}</MenuItem>
        </TextField>
      )}
      {p.children}
      <Box sx={{ flex: 1 }} />
      {p.setTrash && (
        <FormControlLabel control={<Switch checked={!!p.trash} onChange={e => p.setTrash!(e.target.checked)} color="error" />} label={t("Show deleted")} slotProps={{ typography: { sx: { fontSize: 14 } } }} />
      )}
    </Box>
  );
}
