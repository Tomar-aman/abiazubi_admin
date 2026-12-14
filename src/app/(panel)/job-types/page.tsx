"use client";
import MasterDataPage from "@/components/MasterDataPage";
export default function Page() {
  return <MasterDataPage endpoint="/api/job-types" title="Job types" singular="job type" subtitle="E.g. apprenticeship, dual study, internship." usageLabel="Jobs" />;
}
