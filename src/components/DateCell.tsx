"use client";
import { Box, Typography } from "@mui/material";
import { useT } from "@/lib/i18n";

/** Date on top, time below, for table cells. */
export default function DateCell({ value, empty }: { value?: string | null; empty?: string }) {
  const { lang } = useT();
  if (!value) return <Typography sx={{ fontSize: 13, color: "#A0AAB8" }}>{empty || "–"}</Typography>;
  const d = new Date(value);
  const loc = lang === "de" ? "de-DE" : "en-GB";
  return (
    <Box sx={{ whiteSpace: "nowrap", lineHeight: 1.3 }}>
      <Typography sx={{ fontSize: 13, fontWeight: 500, color: "text.primary" }}>{d.toLocaleDateString(loc, { day: "2-digit", month: "short", year: "numeric" })}</Typography>
      <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" })}</Typography>
    </Box>
  );
}
