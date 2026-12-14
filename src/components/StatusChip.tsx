"use client";
import { Box } from "@mui/material";
import { useT } from "@/lib/i18n";

const TONES = {
  active: { bg: "rgba(34,160,107,0.10)", fg: "#17804F", dot: "#22A06B" },
  inactive: { bg: "#F1F4F8", fg: "#5B6676", dot: "#A0AAB8" },
  deleted: { bg: "rgba(229,72,77,0.09)", fg: "#C2373C", dot: "#E5484D" },
};

export default function StatusChip({ status, deleted }: { status?: string; deleted?: boolean }) {
  const { t } = useT();
  const key = deleted ? "deleted" : status === "active" ? "active" : "inactive";
  const c = TONES[key];
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.8, px: 1.2, py: 0.45, borderRadius: 99, bgcolor: c.bg, color: c.fg, fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap" }}>
      <Box component="span" sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: c.dot, boxShadow: key === "active" ? `0 0 0 3px ${c.dot}26` : "none" }} />
      {t(key === "deleted" ? "Deleted" : key === "active" ? "Active" : "Inactive")}
    </Box>
  );
}
