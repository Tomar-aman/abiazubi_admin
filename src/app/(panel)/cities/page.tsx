"use client";
import MasterDataPage from "@/components/MasterDataPage";
export default function Page() {
  return <MasterDataPage endpoint="/api/cities" title="Cities" singular="city" subtitle="Companies choose one or more cities. Users pick a city in the app." usageLabel="Companies" withZip />;
}
