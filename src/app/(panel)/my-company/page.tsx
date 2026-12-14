"use client";
import PageHeader from "@/components/PageHeader";
import CompanyForm from "@/components/CompanyForm";
import { useT } from "@/lib/i18n";

export default function MyCompanyPage() {
  const { t } = useT();
  return (
    <>
      <PageHeader title={t("My company")} subtitle={t("This profile is shown in the app.")} />
      <CompanyForm mine />
    </>
  );
}
