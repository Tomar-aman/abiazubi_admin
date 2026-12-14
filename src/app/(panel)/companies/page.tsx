"use client";
import { useRouter } from "next/navigation";
import DateCell from "@/components/DateCell";
import Link from "next/link";
import { Button, MenuItem, TextField, Typography } from "@mui/material";
import { Add } from "@mui/icons-material";
import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import DataTable from "@/components/DataTable";
import ListToolbar from "@/components/ListToolbar";
import StatusChip from "@/components/StatusChip";
import RowActions from "@/components/RowActions";
import CompanyCell from "@/components/CompanyCell";
import { useList } from "@/components/useList";
import { useRowOps } from "@/components/useRowOps";
import { useOptions } from "@/components/useOptions";
import { useT } from "@/lib/i18n";
import type { Company } from "@/lib/types";

export default function CompaniesPage() {
  const { t } = useT();
  const router = useRouter();
  const [industry, setIndustry] = useState("");
  const [city, setCity] = useState("");
  const L = useList<Company>("/api/companies", { industry, city });
  const ops = useRowOps("/api/companies", L.reload);
  const industries = useOptions("/api/industries");
  const cities = useOptions("/api/cities");

  return (
    <>
      <PageHeader title={t("Companies")} subtitle={t("All company profiles with the same fields as in the app.")}
        actions={<Button component={Link} href="/companies/new" variant="contained" startIcon={<Add />}>{t("New company")}</Button>} />
      <DataTable<Company>
        {...{ rows: L.data.items, total: L.data.total, page: L.page, limit: L.limit, loading: L.loading, error: L.error }}
        onPage={L.setPage} onLimit={L.setLimit}
        onRowClick={L.trash ? undefined : r => router.push(`/companies/${r._id}`)}
        toolbar={
          <ListToolbar search={L.search} setSearch={L.setSearch} status={L.status} setStatus={L.setStatus} trash={L.trash} setTrash={L.setTrash}>
            <TextField select label={t("Industry")} value={industry} onChange={e => setIndustry(e.target.value)} sx={{ width: 180 }}>
              <MenuItem value="">{t("All")}</MenuItem>
              {industries.map(i => <MenuItem key={i._id} value={i._id}>{i.name}</MenuItem>)}
            </TextField>
            <TextField select label={t("City")} value={city} onChange={e => setCity(e.target.value)} sx={{ width: 160 }}>
              <MenuItem value="">{t("All")}</MenuItem>
              {cities.map(i => <MenuItem key={i._id} value={i._id}>{i.name}</MenuItem>)}
            </TextField>
          </ListToolbar>
        }
        cols={[
          { key: "name", label: "Company", render: r => <CompanyCell name={r.name} logo={r.logo} sub={r.email || r.website} /> },
          { key: "industry", label: "Industry", render: r => <Typography sx={{ fontSize: 14, whiteSpace: "nowrap" }}>{r.industry?.name || "–"}</Typography> },
          { key: "cities", label: "Cities", render: r => <Typography sx={{ fontSize: 14, maxWidth: 200 }} noWrap>{r.cities.map(c => c.name).join(", ") || "–"}</Typography> },
          { key: "jobs", label: "Jobs", render: r => r.jobCount ?? 0, align: "center" },
          { key: "login", label: "Login", render: r => r.account ? <Typography sx={{ fontSize: 13 }} noWrap>{r.account.email}</Typography> : <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{t("No login")}</Typography> },
          { key: "status", label: "Status", render: r => <StatusChip status={r.status} deleted={!!r.deletedAt} /> },
          { key: "updated", label: "Updated", render: r => <DateCell value={L.trash ? r.deletedAt : r.updatedAt} /> },
          { key: "act", label: "Actions", align: "right", render: r => (
            <RowActions deleted={!!r.deletedAt} onEdit={() => router.push(`/companies/${r._id}`)} onRestore={() => ops.restore(r._id)}
              onDelete={() => ops.remove(r._id, r.name, t("The company, its jobs and its login are deleted. You can restore them together."))} />
          ) },
        ]}
      />
    </>
  );
}
