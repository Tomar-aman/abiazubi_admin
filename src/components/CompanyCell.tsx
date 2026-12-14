"use client";
import { Avatar, Box, Typography } from "@mui/material";
import { fileUrl } from "@/lib/api";
import { initials } from "@/lib/format";
import type { StoredFile } from "@/lib/types";

// a stable, pleasant colour per name, so companies are easy to tell apart
const PALETTE = [["#0096A4", "#00707B"], ["#F1841D", "#D96A06"], ["#6366F1", "#4F46E5"], ["#0EA5E9", "#0284C7"], ["#22A06B", "#17804F"], ["#E5487A", "#C7305F"], ["#8B5CF6", "#7C3AED"]];
const pick = (s: string) => PALETTE[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % PALETTE.length];

export default function CompanyCell({ name, logo, sub }: { name: string; logo?: StoredFile | null; sub?: React.ReactNode }) {
  const [a, b] = pick(name || "?");
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
      <Avatar variant="rounded" src={logo ? fileUrl(logo.url) : undefined}
        sx={{ width: 40, height: 40, fontSize: 13.5, fontWeight: 700, borderRadius: "12px", background: logo ? "#fff" : `linear-gradient(135deg, ${a}, ${b})`, border: logo ? "1px solid #E9EDF3" : "none", boxShadow: logo ? "none" : `0 4px 10px -4px ${a}99` }}>
        {initials(name)}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600, fontSize: 14, color: "text.primary" }} noWrap>{name}</Typography>
        {sub && <Typography sx={{ fontSize: 12, color: "text.secondary", mt: 0.1 }} noWrap>{sub}</Typography>}
      </Box>
    </Box>
  );
}
