"use client";
import { Box, InputAdornment, MenuItem, TextField, Switch, Typography, IconButton } from "@mui/material";
import { Search, Close, DeleteOutlined } from "@mui/icons-material";
import { useT } from "@/lib/i18n";
import { SURFACE } from "@/theme";

export default function ListToolbar(p: {
  search: string; setSearch: (s: string) => void; status?: string; setStatus?: (s: string) => void;
  trash?: boolean; setTrash?: (b: boolean) => void; children?: React.ReactNode; placeholder?: string;
}) {
  const { t } = useT();
  return (
    <Box sx={{ display: "flex", gap: 1.5, px: 2.5, py: 2, flexWrap: "wrap", alignItems: "center", borderBottom: `1px solid ${SURFACE.border}` }}>
      <TextField
        placeholder={p.placeholder || t("Search …")} value={p.search} onChange={e => p.setSearch(e.target.value)} sx={{ maxWidth: 360, flex: "1 1 240px" }}
        slotProps={{
          input: {
            startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 20, color: "#9AA4B2" }} /></InputAdornment>,
            endAdornment: p.search ? <InputAdornment position="end"><IconButton size="small" onClick={() => p.setSearch("")} edge="end"><Close sx={{ fontSize: 16 }} /></IconButton></InputAdornment> : undefined,
          },
        }}
      />
      {p.setStatus && (
        <TextField select value={p.status} onChange={e => p.setStatus!(e.target.value)} sx={{ width: 170 }}
          slotProps={{ select: { displayEmpty: true, renderValue: v => <Box component="span" sx={{ color: v ? "text.primary" : "#8A94A6" }}>{v ? t(v === "active" ? "Active" : "Inactive") : t("All statuses")}</Box> } }}>
          <MenuItem value="">{t("All statuses")}</MenuItem>
          <MenuItem value="active">{t("Active")}</MenuItem>
          <MenuItem value="inactive">{t("Inactive")}</MenuItem>
        </TextField>
      )}
      {p.children}
      <Box sx={{ flex: 1 }} />
      {p.setTrash && (
        <Box component="label" sx={{
          display: "inline-flex", alignItems: "center", gap: 1, pl: 1.5, pr: 0.5, borderRadius: "12px", cursor: "pointer", userSelect: "none", height: 44,
          border: `1px solid ${p.trash ? "rgba(229,72,77,0.3)" : SURFACE.border}`, bgcolor: p.trash ? "rgba(229,72,77,0.05)" : "#FBFCFE", transition: "all .2s",
        }}>
          <DeleteOutlined sx={{ fontSize: 18, color: p.trash ? "#E5484D" : "#9AA4B2" }} />
          <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: p.trash ? "#C2373C" : "text.secondary" }}>{t("Show deleted")}</Typography>
          <Switch size="small" checked={!!p.trash} onChange={e => p.setTrash!(e.target.checked)} color="error"
            sx={{ m: 1, "& .Mui-checked + .MuiSwitch-track": { bgcolor: "#E5484D !important" } }} />
        </Box>
      )}
    </Box>
  );
}
