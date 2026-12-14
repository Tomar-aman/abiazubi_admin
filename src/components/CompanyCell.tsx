"use client";
import { Avatar, Box, Typography } from "@mui/material";
import { fileUrl } from "@/lib/api";
import { initials } from "@/lib/format";
import type { StoredFile } from "@/lib/types";

export default function CompanyCell({ name, logo, sub }: { name: string; logo?: StoredFile | null; sub?: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
      <Avatar variant="rounded" src={logo ? fileUrl(logo.url) : undefined} sx={{ width: 38, height: 38, bgcolor: "#0096A4", fontSize: 13, fontWeight: 700, borderRadius: 2 }}>{initials(name)}</Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600, fontSize: 14 }} noWrap>{name}</Typography>
        {sub && <Typography sx={{ fontSize: 12, color: "text.secondary" }} noWrap>{sub}</Typography>}
      </Box>
    </Box>
  );
}
