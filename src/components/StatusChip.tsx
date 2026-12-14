"use client";
import { Chip } from "@mui/material";
import { useT } from "@/lib/i18n";

export default function StatusChip({ status, deleted }: { status?: string; deleted?: boolean }) {
  const { t } = useT();
  if (deleted) return <Chip size="small" label={t("Deleted")} sx={{ bgcolor: "#FFF5F5", color: "#C53030" }} />;
  const on = status === "active";
  return <Chip size="small" label={t(on ? "Active" : "Inactive")} sx={{ bgcolor: on ? "#F0FFF4" : "#EDF2F7", color: on ? "#2F855A" : "#4A5568" }} />;
}
