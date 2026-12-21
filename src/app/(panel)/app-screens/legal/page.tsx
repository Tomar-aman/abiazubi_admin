"use client";
import PageHeader from "@/components/PageHeader";
import LegalEditor from "@/components/LegalEditor";
import { useT } from "@/lib/i18n";

export default function PrivacyPageAdmin() {
  const { t } = useT();
  return (
    <>
      <PageHeader title={t("Privacy & terms")} subtitle={t("Privacy policy and terms shown in the app.")} />
      <LegalEditor slug="privacy" />
    </>
  );
}
