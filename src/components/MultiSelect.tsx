"use client";
import { Autocomplete, Chip, TextField } from "@mui/material";
import type { Named } from "@/lib/types";
import { useT } from "@/lib/i18n";

/** value = selected objects (kept even if the option became inactive). */
export default function MultiSelect({ label, options, value, onChange, required, helperText }: { label: string; options: Named[]; value: Named[]; onChange: (v: Named[]) => void; required?: boolean; helperText?: string }) {
  const { t } = useT();
  const merged = [...options, ...value.filter(v => !options.some(o => o._id === v._id))];
  return (
    <Autocomplete
      multiple size="small" options={merged} value={value} disableCloseOnSelect
      getOptionLabel={o => o.name} isOptionEqualToValue={(a, b) => a._id === b._id}
      onChange={(_, v) => onChange(v)} noOptionsText={t("No options")}
      renderValue={(vals, getItemProps) => vals.map((o, i) => { const { key, ...rest } = getItemProps({ index: i }); return <Chip key={key} {...rest} label={o.name} size="small" sx={{ bgcolor: "#E6F6F7", color: "#005C66" }} />; })}
      renderInput={params => <TextField {...params} label={label} required={required && !value.length} helperText={helperText} />}
    />
  );
}
