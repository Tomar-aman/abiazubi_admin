"use client";
import { IconButton, InputAdornment, TextField, Tooltip } from "@mui/material";
import { ContentCopy } from "@mui/icons-material";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";

export default function CopyField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const { t } = useT();
  const { notify } = useNotify();
  const copy = async () => { await navigator.clipboard.writeText(value); notify(t("Copied")); };
  return (
    <TextField label={label} value={value} slotProps={{
      input: { readOnly: true, sx: mono ? { fontFamily: "monospace" } : undefined, endAdornment: <InputAdornment position="end"><Tooltip title={t("Copy")}><IconButton size="small" onClick={copy}><ContentCopy fontSize="small" /></IconButton></Tooltip></InputAdornment> },
    }} />
  );
}
