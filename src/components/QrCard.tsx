"use client";
import { useEffect, useState } from "react";
import { Box, Button, Typography, Skeleton } from "@mui/material";
import { Download, QrCode2 } from "@mui/icons-material";
import { apiBlobUrl } from "@/lib/api";
import { useT } from "@/lib/i18n";
import FormCard from "./FormCard";

export default function QrCard({ companyId, name }: { companyId: string; name: string }) {
  const { t } = useT();
  const [src, setSrc] = useState("");
  useEffect(() => {
    let url = "";
    apiBlobUrl(`/api/companies/${companyId}/qr.png?size=512`).then(u => { url = u; setSrc(u); }).catch(() => setSrc(""));
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [companyId]);
  const download = () => {
    const a = document.createElement("a");
    a.href = src;
    a.download = `qr-${name.replace(/[^\w-]+/g, "_")}.png`;
    a.click();
  };
  return (
    <FormCard title={t("QR code")} icon={<QrCode2 />}>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
        {src ? <Box component="img" src={src} alt="QR" sx={{ width: 180, height: 180, borderRadius: 2, border: "1px solid #E9EDF3" }} /> : <Skeleton variant="rounded" width={180} height={180} />}
        <Typography sx={{ fontSize: 12, color: "text.secondary", textAlign: "center" }}>{t("Contains the company ID. The app loads the company with it.")}</Typography>
        <Typography sx={{ fontSize: 11, fontFamily: "monospace", color: "text.secondary" }}>{companyId}</Typography>
        <Button variant="outlined" color="secondary" startIcon={<Download />} onClick={download} disabled={!src}>{t("Download PNG")}</Button>
      </Box>
    </FormCard>
  );
}
