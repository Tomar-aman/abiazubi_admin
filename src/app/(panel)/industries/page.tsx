"use client";
import MasterDataPage from "@/components/MasterDataPage";
export default function Page() {
  return <MasterDataPage endpoint="/api/industries" title="Industries" singular="industry" subtitle="Chosen by the super admin for each company. Not shown in the app." usageLabel="Companies" />;
}
