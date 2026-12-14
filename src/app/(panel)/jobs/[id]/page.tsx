"use client";
import { useParams } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import JobForm from "@/components/JobForm";
import { useT } from "@/lib/i18n";

export default function EditJobPage() {
  const { t } = useT();
  const { id } = useParams<{ id: string }>();
  return (
    <>
      <PageHeader title={t("Edit job")} back="/jobs" />
      <JobForm id={id} />
    </>
  );
}
