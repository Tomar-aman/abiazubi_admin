"use client";
import PageHeader from "@/components/PageHeader";
import CompanyForm from "@/components/CompanyForm";
import { useT } from "@/lib/i18n";

export default function NewCompanyPage() {
  const { t } = useT();
  return (
    <>
      <PageHeader title={t("New company")} subtitle={t("Create a company without a login. You can add a login later.")} back="/companies" />
      <CompanyForm />
    </>
  );
}
