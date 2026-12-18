"use client";
import { Box, Paper, Typography } from "@mui/material";
import Logo from "./Logo";
import LangToggle from "./LangToggle";
import { BRAND } from "@/theme";

export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2, background: `linear-gradient(135deg, ${BRAND.teal}, ${BRAND.tealDark})`, position: "relative", overflow: "hidden" }}>
      <Box sx={{ position: "absolute", width: 420, height: 420, borderRadius: "50%", background: BRAND.violet, opacity: 0.25, filter: "blur(80px)", top: -120, right: -100 }} />
      <Box sx={{ position: "absolute", top: 16, right: 16, bgcolor: "#fff", borderRadius: 2 }}><LangToggle /></Box>
      <Paper sx={{ width: "100%", maxWidth: 420, p: { xs: 3, sm: 4.5 }, position: "relative", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" }}>
        <Box sx={{ mb: 3 }}><Logo height={62} /></Box>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>{title}</Typography>
        {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5, mb: 1, fontSize: 14 }}>{subtitle}</Typography>}
        <Box sx={{ mt: 2.5 }}>{children}</Box>
      </Paper>
    </Box>
  );
}
