"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@mui/material";
import { Work } from "@mui/icons-material";
import PageHeader from "@/components/PageHeader";
import CompanyForm from "@/components/CompanyForm";
import { useT } from "@/lib/i18n";

export default function EditCompanyPage() {
  const { t } = useT();
  const { id } = useParams<{ id: string }>();
  return (
    <>
      <PageHeader title={t("Edit company")} back="/companies"
        actions={<Button component={Link} href={`/jobs?company=${id}`} variant="outlined" color="secondary" startIcon={<Work />}>{t("Jobs of this company")}</Button>} />
      <CompanyForm id={id} />
    </>
  );
}
