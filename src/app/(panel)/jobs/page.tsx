"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Box, Button, Chip, MenuItem, TextField, Typography } from "@mui/material";
import { Add, Close } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import ListToolbar from "@/components/ListToolbar";
import StatusChip from "@/components/StatusChip";
import RowActions from "@/components/RowActions";
import CompanyCell from "@/components/CompanyCell";
import { useList } from "@/components/useList";
import { useRowOps } from "@/components/useRowOps";
import { useOptions } from "@/components/useOptions";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";
import type { Job, Company } from "@/lib/types";

export default function JobsPage() {
  const { t, lang } = useT();
  const { user } = useAuth();
  const router = useRouter();
  const isSuper = user?.role === "superadmin";
  const [company, setCompany] = useState<{ _id: string; name: string } | null>(null);
  const [jobType, setJobType] = useState("");
  const types = useOptions("/api/job-types");
  const L = useList<Job>("/api/jobs", { company: company?._id, jobType });
  const ops = useRowOps("/api/jobs", L.reload);

  // /jobs?company=<id> from a company page
  useEffect(() => {
    const cid = new URLSearchParams(window.location.search).get("company");
    if (isSuper && cid) api<Company>(`/api/companies/${cid}`).then(c => setCompany({ _id: c._id, name: c.name })).catch(() => undefined);
  }, [isSuper]);

  const newHref = company ? `/jobs/new?company=${company._id}` : "/jobs/new";
  return (
    <>
      <PageHeader title={t(isSuper ? "Jobs" : "My jobs")} subtitle={t(isSuper ? "All job postings of all companies." : "Create job postings and keep them up to date.")}
        actions={<Button component={Link} href={newHref} variant="contained" startIcon={<Add />}>{t("New job")}</Button>} />
      <DataTable<Job>
        {...{ rows: L.data.items, total: L.data.total, page: L.page, limit: L.limit, loading: L.loading, error: L.error }}
        onPage={L.setPage} onLimit={L.setLimit}
        onRowClick={L.trash ? undefined : r => router.push(`/jobs/${r._id}`)}
        toolbar={
          <ListToolbar search={L.search} setSearch={L.setSearch} status={L.status} setStatus={L.setStatus} trash={isSuper ? L.trash : undefined} setTrash={isSuper ? L.setTrash : undefined}>
            <TextField select label={t("Job type")} value={jobType} onChange={e => setJobType(e.target.value)} sx={{ width: 180 }}>
              <MenuItem value="">{t("All")}</MenuItem>
              {types.map(i => <MenuItem key={i._id} value={i._id}>{i.name}</MenuItem>)}
            </TextField>
            {company && <Chip label={company.name} onDelete={() => { setCompany(null); window.history.replaceState(null, "", "/jobs"); }} deleteIcon={<Close />} sx={{ bgcolor: "#E6F6F7", color: "#005C66" }} />}
          </ListToolbar>
        }
        cols={[
          { key: "title", label: "Job", render: r => (
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{r.title}</Typography>
              <Box sx={{ display: "flex", gap: 0.5, mt: 0.5, flexWrap: "wrap" }}>{r.jobTypes.map(x => <Chip key={x._id} label={x.name} size="small" sx={{ height: 22, fontSize: 11, bgcolor: "#E6F6F7", color: "#005C66" }} />)}</Box>
            </Box>
          ) },
          ...(isSuper ? [{ key: "company", label: "Company", render: (r: Job) => <CompanyCell name={r.company?.name || "–"} logo={r.company?.logo} /> }] : []),
          { key: "email", label: "Application e-mail", render: r => <Typography sx={{ fontSize: 13 }} noWrap>{r.applicationEmail || "–"}</Typography> },
          { key: "status", label: "Status", render: r => <StatusChip status={r.status} deleted={!!r.deletedAt} /> },
          { key: "updated", label: "Updated", render: r => <Typography sx={{ fontSize: 13, whiteSpace: "nowrap" }}>{fmtDate(L.trash ? r.deletedAt : r.updatedAt, lang)}</Typography> },
          { key: "act", label: "", align: "right", render: r => (
            <RowActions deleted={!!r.deletedAt} onEdit={() => router.push(`/jobs/${r._id}`)} onDelete={() => ops.remove(r._id, r.title)} onRestore={isSuper ? () => ops.restore(r._id) : undefined} />
          ) },
        ]}
      />
    </>
  );
}
