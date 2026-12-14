"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Box, Paper, Typography, Skeleton, Button } from "@mui/material";
import { Business, Work, Badge, LocationCity, Factory, Label, Add } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import StatusChip from "@/components/StatusChip";
import CompanyCell from "@/components/CompanyCell";
import { api } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import type { DashboardData } from "@/lib/types";

export default function DashboardPage() {
  const { t, lang } = useT();
  const { user } = useAuth();
  const [d, setD] = useState<DashboardData | null>(null);
  useEffect(() => { api<DashboardData>("/api/dashboard").then(setD).catch(() => undefined); }, []);
  const c = d?.counts;
  const tiles = [
    { label: "Companies", value: c?.companies, sub: c && t("{n} active", { n: c.activeCompanies }), icon: <Business />, href: "/companies", color: "#0096A4" },
    { label: "Jobs", value: c?.jobs, sub: c && t("{n} active", { n: c.activeJobs }), icon: <Work />, href: "/jobs", color: "#F1841D" },
    { label: "Company accounts", value: c?.accounts, icon: <Badge />, href: "/accounts", color: "#805AD5" },
    { label: "Cities", value: c?.cities, icon: <LocationCity />, href: "/cities", color: "#2B6CB0" },
    { label: "Industries", value: c?.industries, icon: <Factory />, href: "/industries", color: "#2F855A" },
    { label: "Job types", value: c?.jobTypes, icon: <Label />, href: "/job-types", color: "#C05621" },
  ];
  return (
    <>
      <PageHeader title={t("Welcome, {name}", { name: user?.name || "Admin" })} subtitle={t("Overview of UniRegional")}
        actions={<><Button component={Link} href="/accounts?new=1" variant="contained" startIcon={<Add />}>{t("New company account")}</Button></>} />
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(3, 1fr)", xl: "repeat(6, 1fr)" }, gap: 2, mb: 3 }}>
        {tiles.map(x => (
          <Paper key={x.label} component={Link} href={x.href} sx={{ p: 2.2, border: "1px solid #E9EDF3", display: "block", boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 4px 16px -4px rgba(16,24,40,0.06)", transition: "all .25s cubic-bezier(.2,.8,.2,1)", "&:hover": { boxShadow: "0 2px 4px rgba(16,24,40,0.05), 0 16px 36px -10px rgba(16,24,40,0.14)", transform: "translateY(-3px)" } }}>
            <Box sx={{ width: 40, height: 40, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: x.color + "1A", color: x.color, mb: 1.5 }}>{x.icon}</Box>
            <Typography sx={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1 }}>{x.value ?? <Skeleton width={40} />}</Typography>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "text.secondary" }}>{t(x.label)}</Typography>
            {x.sub && <Typography sx={{ fontSize: 12, color: "#2F855A", mt: 0.3 }}>{x.sub}</Typography>}
          </Paper>
        ))}
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
        <Paper sx={{ p: 2.5, border: "1px solid #E9EDF3", boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 4px 16px -4px rgba(16,24,40,0.06)" }}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{t("Latest companies")}</Typography>
          {(d?.recentCompanies || []).map(x => (
            <Box key={x._id} component={Link} href={`/companies/${x._id}`} sx={{ display: "flex", alignItems: "center", gap: 1, py: 1.2, borderBottom: "1px solid #EDF2F7" }}>
              <Box sx={{ flex: 1, minWidth: 0 }}><CompanyCell name={x.name} logo={x.logo} sub={fmtDate(x.createdAt, lang)} /></Box>
              <StatusChip status={x.status} />
            </Box>
          ))}
          {d && !d.recentCompanies.length && <Typography color="text.secondary" sx={{ fontSize: 14 }}>{t("Nothing found")}</Typography>}
        </Paper>
        <Paper sx={{ p: 2.5, border: "1px solid #E9EDF3", boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 4px 16px -4px rgba(16,24,40,0.06)" }}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{t("Latest jobs")}</Typography>
          {(d?.recentJobs || []).map(x => (
            <Box key={x._id} component={Link} href={`/jobs/${x._id}`} sx={{ display: "flex", alignItems: "center", gap: 1, py: 1.2, borderBottom: "1px solid #EDF2F7" }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, fontSize: 14 }} noWrap>{x.title}</Typography>
                <Typography sx={{ fontSize: 12, color: "text.secondary" }} noWrap>{x.company?.name} · {fmtDate(x.createdAt, lang)}</Typography>
              </Box>
              <StatusChip status={x.status} />
            </Box>
          ))}
          {d && !d.recentJobs.length && <Typography color="text.secondary" sx={{ fontSize: 14 }}>{t("Nothing found")}</Typography>}
        </Paper>
      </Box>
    </>
  );
}
