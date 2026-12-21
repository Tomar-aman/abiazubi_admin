"use client";
import PageHeader from "@/components/PageHeader";
import LegalEditor from "@/components/LegalEditor";
import { useT } from "@/lib/i18n";

export default function ImprintPageAdmin() {
  const { t } = useT();
  return (
    <>
      <PageHeader title={t("Imprint")} subtitle={t("Imprint (Impressum) shown in the app under “More”.")} />
      <LegalEditor slug="imprint" />
    </>
  );
}
