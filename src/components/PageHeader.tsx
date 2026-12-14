"use client";
import { Box, Typography, IconButton } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import Link from "next/link";

export default function PageHeader({ title, subtitle, back, actions }: { title: string; subtitle?: string; back?: string; actions?: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", alignItems: { xs: "flex-start", sm: "center" }, gap: 2, mb: 3, flexWrap: "wrap" }}>
      {back && <IconButton component={Link} href={back} sx={{ bgcolor: "#fff", border: "1px solid #E9EDF3" }}><ArrowBack /></IconButton>}
      <Box sx={{ flex: 1, minWidth: 200 }}>
        <Typography variant="h4" sx={{ fontSize: { xs: 22, md: 26 } }}>{title}</Typography>
        {subtitle && <Typography color="text.secondary" sx={{ fontSize: 14, mt: 0.3 }}>{subtitle}</Typography>}
      </Box>
      {actions && <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>{actions}</Box>}
    </Box>
  );
}
