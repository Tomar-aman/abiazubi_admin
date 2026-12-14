"use client";
import PageHeader from "@/components/PageHeader";
import JobForm from "@/components/JobForm";
import { useT } from "@/lib/i18n";

export default function NewJobPage() {
  const { t } = useT();
  return (
    <>
      <PageHeader title={t("New job")} back="/jobs" />
      <JobForm />
    </>
  );
}
