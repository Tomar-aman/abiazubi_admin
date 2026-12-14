"use client";
import { Paper, Typography, Box } from "@mui/material";

export default function FormCard({ title, icon, children, action }: { title: string; icon?: React.ReactNode; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Paper sx={{ p: { xs: 2, md: 3 }, border: "1px solid #E2E8F0" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2.2 }}>
        {icon && <Box sx={{ color: "#0096A4", display: "flex" }}>{icon}</Box>}
        <Typography sx={{ fontWeight: 700, fontSize: 16, flex: 1 }}>{title}</Typography>
        {action}
      </Box>
      {children}
    </Paper>
  );
}
