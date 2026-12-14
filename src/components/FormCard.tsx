"use client";
import { Paper, Typography, Box } from "@mui/material";
import { BRAND, SURFACE } from "@/theme";

type Props = {
  title: string; subtitle?: string; icon?: React.ReactNode; children: React.ReactNode;
  action?: React.ReactNode; footer?: React.ReactNode; tone?: "teal" | "orange";
};

export default function FormCard({ title, subtitle, icon, children, action, footer, tone = "teal" }: Props) {
  const c = tone === "orange" ? BRAND.orange : BRAND.teal;
  return (
    <Paper sx={{ border: `1px solid ${SURFACE.border}`, boxShadow: SURFACE.shadow, overflow: "hidden", transition: `box-shadow .25s ${SURFACE.ease}`, "&:hover": { boxShadow: SURFACE.shadowHover } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.6, px: { xs: 2.2, md: 3 }, pt: { xs: 2.2, md: 2.8 }, pb: 2.2 }}>
        {icon && (
          <Box sx={{
            width: 42, height: 42, flexShrink: 0, borderRadius: "13px", display: "grid", placeItems: "center", color: c,
            background: `linear-gradient(135deg, ${c}1F, ${c}0A)`, border: `1px solid ${c}26`, "& svg": { fontSize: 21 },
          }}>{icon}</Box>
        )}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 16, letterSpacing: -0.2, lineHeight: 1.3 }}>{title}</Typography>
          {subtitle && <Typography sx={{ fontSize: 13, color: "text.secondary", mt: 0.3, lineHeight: 1.45 }}>{subtitle}</Typography>}
        </Box>
        {action}
      </Box>
      <Box sx={{ px: { xs: 2.2, md: 3 }, pb: footer ? 2.6 : { xs: 2.2, md: 3 } }}>{children}</Box>
      {footer && (
        <Box sx={{ px: { xs: 2.2, md: 3 }, py: 1.8, borderTop: `1px solid ${SURFACE.border}`, bgcolor: "#FAFBFD", display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
          {footer}
        </Box>
      )}
    </Paper>
  );
}
