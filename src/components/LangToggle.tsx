"use client";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useT } from "@/lib/i18n";

export default function LangToggle() {
  const { lang, setLang } = useT();
  return (
    <ToggleButtonGroup size="small" exclusive value={lang} onChange={(_, v) => v && setLang(v)} sx={{ "& .MuiToggleButton-root": { px: 1.3, py: 0.3, fontWeight: 700, fontSize: 12 } }}>
      <ToggleButton value="en">EN</ToggleButton>
      <ToggleButton value="de">DE</ToggleButton>
    </ToggleButtonGroup>
  );
}
