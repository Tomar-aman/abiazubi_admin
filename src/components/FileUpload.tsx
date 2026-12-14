"use client";
import { useRef, useState } from "react";
import { Box, Button, IconButton, LinearProgress, Typography, Avatar } from "@mui/material";
import { CloudUpload, Close, PictureAsPdf, Description, AddPhotoAlternate } from "@mui/icons-material";
import { api, fileUrl, errMsg } from "@/lib/api";
import { fmtSize } from "@/lib/format";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";
import type { StoredFile } from "@/lib/types";

async function upload(files: FileList, kind: "image" | "document") {
  const fd = new FormData();
  Array.from(files).forEach(f => fd.append("files", f));
  const r = await api<{ files: StoredFile[] }>(`/api/uploads?kind=${kind}`, { form: fd });
  return r.files;
}

export function ImagesField({ value, onChange, max = 20 }: { value: StoredFile[]; onChange: (v: StoredFile[]) => void; max?: number }) {
  const { t } = useT();
  const { notify } = useNotify();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (fl: FileList | null) => {
    if (!fl?.length) return;
    setBusy(true);
    try { onChange([...value, ...(await upload(fl, "image"))].slice(0, max)); }
    catch (e) { notify(t(errMsg(e)), "error"); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  };
  return (
    <Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 1.5 }}>
        {value.map((f, i) => (
          <Box key={f.url} sx={{ position: "relative", aspectRatio: "1", borderRadius: 2, overflow: "hidden", border: "1px solid #E2E8F0", bgcolor: "#F7FAFC" }}>
            <Box component="img" src={fileUrl(f.url)} alt={f.name} sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <IconButton size="small" onClick={() => onChange(value.filter((_, j) => j !== i))} sx={{ position: "absolute", top: 4, right: 4, bgcolor: "rgba(26,32,44,0.65)", color: "#fff", "&:hover": { bgcolor: "rgba(26,32,44,0.85)" } }}><Close sx={{ fontSize: 16 }} /></IconButton>
          </Box>
        ))}
        {value.length < max && (
          <Box onClick={() => ref.current?.click()} sx={{ aspectRatio: "1", borderRadius: 2, border: "2px dashed #9DD8DE", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0.5, cursor: "pointer", color: "#0096A4", bgcolor: "#F2FBFC", "&:hover": { bgcolor: "#E6F6F7" } }}>
            <AddPhotoAlternate /><Typography sx={{ fontSize: 12, fontWeight: 600 }}>{t("Upload")}</Typography>
          </Box>
        )}
      </Box>
      {busy && <LinearProgress color="secondary" sx={{ mt: 1 }} />}
      <Typography sx={{ fontSize: 12, color: "text.secondary", mt: 1 }}>{t("JPG, PNG or WEBP, max. 5 MB")}</Typography>
      <input ref={ref} type="file" hidden multiple accept="image/jpeg,image/png,image/webp" onChange={e => pick(e.target.files)} />
    </Box>
  );
}

export function LogoField({ value, onChange, fallback }: { value?: StoredFile | null; onChange: (v: StoredFile | null) => void; fallback: string }) {
  const { t } = useT();
  const { notify } = useNotify();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (fl: FileList | null) => {
    if (!fl?.length) return;
    setBusy(true);
    try { onChange((await upload(fl, "image"))[0]); }
    catch (e) { notify(t(errMsg(e)), "error"); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  };
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Avatar variant="rounded" src={value ? fileUrl(value.url) : undefined} sx={{ width: 76, height: 76, bgcolor: "#0096A4", fontWeight: 800, fontSize: 22, borderRadius: 3 }}>{fallback}</Avatar>
      <Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button size="small" variant="outlined" color="secondary" startIcon={<CloudUpload />} onClick={() => ref.current?.click()} disabled={busy}>{t(value ? "Change logo" : "Upload logo")}</Button>
          {value && <Button size="small" color="error" onClick={() => onChange(null)}>{t("Remove")}</Button>}
        </Box>
        <Typography sx={{ fontSize: 12, color: "text.secondary", mt: 0.8 }}>{t("Square PNG or JPG, max. 5 MB")}</Typography>
      </Box>
      <input ref={ref} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={e => pick(e.target.files)} />
    </Box>
  );
}

export function DocumentsField({ value, onChange, max = 20 }: { value: StoredFile[]; onChange: (v: StoredFile[]) => void; max?: number }) {
  const { t } = useT();
  const { notify } = useNotify();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (fl: FileList | null) => {
    if (!fl?.length) return;
    setBusy(true);
    try { onChange([...value, ...(await upload(fl, "document"))].slice(0, max)); }
    catch (e) { notify(t(errMsg(e)), "error"); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  };
  return (
    <Box>
      {value.map((f, i) => {
        const pdf = f.mimeType === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
        return (
          <Box key={f.url} sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1.2, borderBottom: "1px solid #EDF2F7" }}>
            <Box sx={{ width: 38, height: 38, borderRadius: 2, display: "grid", placeItems: "center", bgcolor: pdf ? "#FFF5F5" : "#EBF8FF", color: pdf ? "#E53E3E" : "#2B6CB0" }}>{pdf ? <PictureAsPdf /> : <Description />}</Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography component="a" href={fileUrl(f.url)} target="_blank" sx={{ fontSize: 14, fontWeight: 600, display: "block" }} noWrap>{f.name}</Typography>
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>{pdf ? "PDF" : "Word"} {fmtSize(f.size)}</Typography>
            </Box>
            <IconButton size="small" color="error" onClick={() => onChange(value.filter((_, j) => j !== i))}><Close fontSize="small" /></IconButton>
          </Box>
        );
      })}
      {busy && <LinearProgress color="secondary" sx={{ my: 1 }} />}
      {value.length < max && (
        <Button fullWidth variant="outlined" color="secondary" startIcon={<CloudUpload />} onClick={() => ref.current?.click()} sx={{ mt: 1.5, borderStyle: "dashed", py: 1.2 }}>{t("Upload document (PDF, Word)")}</Button>
      )}
      <input ref={ref} type="file" hidden multiple accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={e => pick(e.target.files)} />
    </Box>
  );
}
