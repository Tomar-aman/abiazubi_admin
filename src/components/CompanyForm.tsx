"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, IconButton, MenuItem, TextField, Typography, InputAdornment, CircularProgress } from "@mui/material";
import { Business, ContactPhone, Place, Description, Image as ImageIcon, AttachFile, YouTube, Add, Delete, Lock, Save, Badge } from "@mui/icons-material";
import FormCard from "./FormCard";
import YouTubePreview from "./YouTubePreview";
import StatusSwitch from "./StatusSwitch";
import MultiSelect from "./MultiSelect";
import RichText from "./RichText";
import QrCard from "./QrCard";
import { ImagesField, DocumentsField, LogoField } from "./FileUpload";
import { useOptions } from "./useOptions";
import { api, ApiError } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { initials, fmtDate } from "@/lib/format";
import type { Company, Named } from "@/lib/types";
import Link from "next/link";

type Form = Omit<Company, "_id" | "createdAt" | "updatedAt" | "industry"> & { industry: string };
const empty: Form = {
  name: "", logo: null, industry: "", cities: [], status: "active", email: "", phone: "", mobile: "", website: "",
  address: { street: "", zip: "", city: "" }, description: "", images: [], documents: [], videos: [],
};

/** id = undefined → create (super admin). mine → the company user's own company. */
export default function CompanyForm({ id, mine }: { id?: string; mine?: boolean }) {
  const { t, lang } = useT();
  const { user } = useAuth();
  const { notify } = useNotify();
  const router = useRouter();
  const isSuper = user?.role === "superadmin";
  const cities = useOptions("/api/cities");
  const industries = useOptions("/api/industries");
  const [f, setF] = useState<Form>(empty);
  const [meta, setMeta] = useState<Company | null>(null);
  const [loading, setLoading] = useState(!!id || !!mine);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [industryName, setIndustryName] = useState("");

  useEffect(() => {
    if (!id && !mine) return;
    api<Company>(mine ? "/api/companies/me" : `/api/companies/${id}`)
      .then(c => {
        setMeta(c);
        setIndustryName(c.industry?.name || "");
        setF({ ...empty, ...c, industry: c.industry?._id || "", address: { ...empty.address, ...c.address } });
      })
      .catch(e => notify(t(e.message), "error"))
      .finally(() => setLoading(false));
  }, [id, mine]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF(p => ({ ...p, [k]: v }));
  const setAddr = (k: keyof Form["address"], v: string) => setF(p => ({ ...p, address: { ...p.address, [k]: v } }));
  const industryOptions = useMemo(() => (f.industry && !industries.some(i => i._id === f.industry) && industryName ? [...industries, { _id: f.industry, name: industryName }] : industries), [industries, f.industry, industryName]);

  const save = async () => {
    setErrors({});
    if (!f.name.trim()) return setErrors({ name: t("Company name is required") });
    const body: Record<string, unknown> = {
      name: f.name, logo: f.logo || null, cities: f.cities.map((c: Named) => c._id), status: f.status, email: f.email, phone: f.phone, mobile: f.mobile,
      website: f.website, address: f.address, description: f.description, images: f.images, documents: f.documents, videos: f.videos.filter(v => v.trim()),
    };
    if (isSuper) body.industry = f.industry || null;
    setSaving(true);
    try {
      const c = await api<Company>(id || mine ? `/api/companies/${id || meta?._id}` : "/api/companies", { method: id || mine ? "PATCH" : "POST", body });
      notify(t("Saved"));
      if (!id && !mine) router.replace(`/companies/${c._id}`);
      else setMeta(m => (m ? { ...m, ...c } : c));
    } catch (e) {
      const err = e as ApiError;
      if (err.details) setErrors(Object.fromEntries(err.details.map(d => [d.path, t(d.message)])));
      notify(t(err.message), "error");
    } finally { setSaving(false); }
  };

  if (loading) return <Box sx={{ display: "grid", placeItems: "center", py: 10 }}><CircularProgress color="secondary" /></Box>;
  const e = (k: string) => ({ error: !!errors[k], helperText: errors[k] });

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1fr) 340px" }, gap: 3, alignItems: "start" }}>
      <Box sx={{ display: "grid", gap: 3 }}>
        <FormCard title={t("Company details")} icon={<Business />}>
          <Box sx={{ display: "grid", gap: 2.2 }}>
            <LogoField value={f.logo} onChange={v => set("logo", v)} fallback={initials(f.name)} />
            <TextField label={t("Company name")} required value={f.name} onChange={ev => set("name", ev.target.value)} {...e("name")} />
            {isSuper ? (
              <TextField select label={t("Industry")} value={f.industry} onChange={ev => set("industry", ev.target.value)} helperText={t("Only visible in the admin panel, not in the app.")}>
                <MenuItem value="">{t("– none –")}</MenuItem>
                {industryOptions.map(i => <MenuItem key={i._id} value={i._id}>{i.name}</MenuItem>)}
              </TextField>
            ) : (
              <TextField label={t("Industry")} value={industryName || "–"} disabled helperText={t("Set by the super admin")}
                slotProps={{ input: { endAdornment: <InputAdornment position="end"><Lock fontSize="small" /></InputAdornment> } }} />
            )}
            <StatusSwitch value={f.status} onChange={v => set("status", v)} hint={t("Only active companies are visible in the app.")} />
          </Box>
        </FormCard>

        <FormCard title={t("Contact")} icon={<ContactPhone />}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.2 }}>
            <TextField label={t("E-mail")} type="email" value={f.email} onChange={ev => set("email", ev.target.value)} {...e("email")} />
            <TextField label={t("Phone")} value={f.phone} onChange={ev => set("phone", ev.target.value)} {...e("phone")} />
            <TextField label={t("Mobile (optional)")} value={f.mobile} onChange={ev => set("mobile", ev.target.value)} {...e("mobile")} />
            <TextField label={t("Website")} value={f.website} onChange={ev => set("website", ev.target.value)} placeholder="www.example.de" {...e("website")} />
          </Box>
        </FormCard>

        <FormCard title={t("Address & cities")} icon={<Place />}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr 1.4fr" }, gap: 2.2 }}>
            <TextField label={t("Street & number")} value={f.address.street} onChange={ev => setAddr("street", ev.target.value)} />
            <TextField label={t("ZIP")} value={f.address.zip} onChange={ev => setAddr("zip", ev.target.value)} />
            <TextField label={t("Town")} value={f.address.city} onChange={ev => setAddr("city", ev.target.value)} />
          </Box>
          <Box sx={{ mt: 2.2 }}>
            <MultiSelect label={t("Cities")} options={cities} value={f.cities} onChange={v => set("cities", v)} helperText={t("The company is listed in these cities in the app.")} />
          </Box>
        </FormCard>

        <FormCard title={t("Description")} icon={<Description />}>
          <RichText value={f.description} onChange={v => set("description", v)} />
        </FormCard>

        <FormCard title={t("Images")} icon={<ImageIcon />}>
          <ImagesField value={f.images} onChange={v => set("images", v)} />
        </FormCard>

        <FormCard title={t("Documents")} icon={<AttachFile />}>
          <DocumentsField value={f.documents} onChange={v => set("documents", v)} />
        </FormCard>

        <FormCard title={t("YouTube videos")} icon={<YouTube />}>
          <Box sx={{ display: "grid", gap: 1.5 }}>
            {f.videos.map((v, i) => (
              <Box key={i} sx={{ display: "grid", gap: 1 }}>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <TextField value={v} placeholder="https://www.youtube.com/watch?v=…" onChange={ev => set("videos", f.videos.map((x, j) => (j === i ? ev.target.value : x)))} {...e(`videos.${i}`)} />
                  <IconButton color="error" onClick={() => set("videos", f.videos.filter((_, j) => j !== i))}><Delete /></IconButton>
                </Box>
                <YouTubePreview url={v} />
              </Box>
            ))}
            {f.videos.length < 10 && <Button startIcon={<Add />} color="secondary" onClick={() => set("videos", [...f.videos, ""])} sx={{ justifySelf: "start" }}>{t("Add video link")}</Button>}
          </Box>
        </FormCard>
      </Box>

      <Box sx={{ display: "grid", gap: 3, position: { lg: "sticky" }, top: { lg: 88 } }}>
        <FormCard title={t("Save")} icon={<Save />}>
          <Button fullWidth variant="contained" size="large" onClick={save} disabled={saving} startIcon={<Save />}>{t(id || mine ? "Save changes" : "Create company")}</Button>
          {meta && (
            <Box sx={{ mt: 2, display: "grid", gap: 0.6, fontSize: 13, color: "text.secondary" }}>
              <span>{t("Created")}: {fmtDate(meta.createdAt, lang)}</span>
              <span>{t("Updated")}: {fmtDate(meta.updatedAt, lang)}</span>
            </Box>
          )}
        </FormCard>
        {isSuper && meta && (
          <FormCard title={t("Login")} icon={<Badge />}>
            {meta.account ? (
              <Box sx={{ fontSize: 14 }}>
                <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{meta.account.email}</Typography>
                <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{t(meta.account.status === "active" ? "Active" : "Inactive")}</Typography>
                <Button component={Link} href="/accounts" size="small" color="secondary" sx={{ mt: 1, px: 0 }}>{t("Manage in company accounts")}</Button>
              </Box>
            ) : (
              <Box>
                <Alert severity="info" sx={{ mb: 1.5 }}>{t("This company has no login yet.")}</Alert>
                <Button component={Link} href={`/accounts?company=${meta._id}`} variant="outlined" color="secondary" fullWidth>{t("Create login")}</Button>
              </Box>
            )}
          </FormCard>
        )}
        {meta && <QrCard companyId={meta._id} name={meta.name} />}
      </Box>
    </Box>
  );
}
