"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Autocomplete, Box, Button, CircularProgress, InputAdornment, TextField } from "@mui/material";
import { Work, ContactPhone, Description, Image as ImageIcon, AttachFile, Save, Lock } from "@mui/icons-material";
import FormCard from "./FormCard";
import StatusSwitch from "./StatusSwitch";
import MultiSelect from "./MultiSelect";
import RichText from "./RichText";
import { ImagesField, DocumentsField } from "./FileUpload";
import { useOptions } from "./useOptions";
import { api, ApiError, qs } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";
import type { Job, Named, Page, Company } from "@/lib/types";

type Form = { company: Named | null; title: string; jobTypes: Named[]; status: "active" | "inactive"; applicationEmail: string; phone: string; website: string; description: string; images: Job["images"]; documents: Job["documents"] };
const empty: Form = { company: null, title: "", jobTypes: [], status: "active", applicationEmail: "", phone: "", website: "", description: "", images: [], documents: [] };

/** Company picker with server-side search (super admin). */
function CompanyPicker({ value, onChange, error }: { value: Named | null; onChange: (v: Named | null) => void; error?: string }) {
  const { t } = useT();
  const [input, setInput] = useState("");
  const [opts, setOpts] = useState<Named[]>([]);
  useEffect(() => {
    const h = setTimeout(() => {
      api<Page<Company>>("/api/companies" + qs({ search: input, limit: 20, sortBy: "name", sortDir: "asc" })).then(r => setOpts(r.items.map(c => ({ _id: c._id, name: c.name })))).catch(() => undefined);
    }, 250);
    return () => clearTimeout(h);
  }, [input]);
  return (
    <Autocomplete
      size="small" options={value && !opts.some(o => o._id === value._id) ? [value, ...opts] : opts} value={value}
      getOptionLabel={o => o.name} isOptionEqualToValue={(a, b) => a._id === b._id} filterOptions={x => x}
      onInputChange={(_, v) => setInput(v)} onChange={(_, v) => onChange(v)} noOptionsText={t("No options")}
      renderInput={p => <TextField {...p} label={t("Company")} required error={!!error} helperText={error} />}
    />
  );
}

export default function JobForm({ id }: { id?: string }) {
  const { t, lang } = useT();
  const { user } = useAuth();
  const { notify } = useNotify();
  const router = useRouter();
  const isSuper = user?.role === "superadmin";
  const types = useOptions("/api/job-types");
  const [f, setF] = useState<Form>(empty);
  const [meta, setMeta] = useState<Job | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) {
      // super admin coming from a company page: /jobs/new?company=<id>
      const cid = new URLSearchParams(window.location.search).get("company");
      if (isSuper && cid) api<Company>(`/api/companies/${cid}`).then(c => setF(p => ({ ...p, company: { _id: c._id, name: c.name } }))).catch(() => undefined);
      return;
    }
    api<Job>(`/api/jobs/${id}`)
      .then(j => { setMeta(j); setF({ company: { _id: j.company._id, name: j.company.name }, title: j.title, jobTypes: j.jobTypes, status: j.status, applicationEmail: j.applicationEmail, phone: j.phone || "", website: j.website || "", description: j.description, images: j.images, documents: j.documents }); })
      .catch(e => notify(t(e.message), "error"))
      .finally(() => setLoading(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF(p => ({ ...p, [k]: v }));

  const save = async () => {
    setErrors({});
    const errs: Record<string, string> = {};
    if (!f.title.trim()) errs.title = t("Job title is required");
    if (isSuper && !f.company) errs.company = t("Please choose a company");
    if (Object.keys(errs).length) return setErrors(errs);
    const body: Record<string, unknown> = { title: f.title, jobTypes: f.jobTypes.map(x => x._id), status: f.status, applicationEmail: f.applicationEmail, phone: f.phone, website: f.website, description: f.description, images: f.images, documents: f.documents };
    if (isSuper) body.company = f.company!._id;
    setSaving(true);
    try {
      const j = await api<Job>(id ? `/api/jobs/${id}` : "/api/jobs", { method: id ? "PATCH" : "POST", body });
      notify(t("Saved"));
      if (!id) router.replace(`/jobs/${j._id}`);
      else setMeta(j);
    } catch (e) {
      const err = e as ApiError;
      if (err.details) setErrors(Object.fromEntries(err.details.map(d => [d.path, t(d.message)])));
      notify(t(err.message), "error");
    } finally { setSaving(false); }
  };

  if (loading) return <Box sx={{ display: "grid", placeItems: "center", py: 10 }}><CircularProgress color="secondary" /></Box>;
  const companyName = user?.company?.name || f.company?.name || "";

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1fr) 340px" }, gap: 3, alignItems: "start" }}>
      <Box sx={{ display: "grid", gap: 3 }}>
        <FormCard title={t("Job details")} icon={<Work />}>
          <Box sx={{ display: "grid", gap: 2.2 }}>
            {isSuper ? (
              <CompanyPicker value={f.company} onChange={v => set("company", v)} error={errors.company} />
            ) : (
              <TextField label={t("Company")} value={companyName} disabled slotProps={{ input: { endAdornment: <InputAdornment position="end"><Lock fontSize="small" /></InputAdornment> } }} />
            )}
            <TextField label={t("Job title")} required value={f.title} onChange={e => set("title", e.target.value)} error={!!errors.title} helperText={errors.title} />
            <MultiSelect label={t("Job types")} options={types} value={f.jobTypes} onChange={v => set("jobTypes", v)} />
            <StatusSwitch value={f.status} onChange={v => set("status", v)} hint={t("Only active jobs are visible in the app.")} />
          </Box>
        </FormCard>
        <FormCard title={t("Contact")} icon={<ContactPhone />}>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.2 }}>
            <TextField label={t("E-mail")} type="email" value={f.applicationEmail} onChange={e => set("applicationEmail", e.target.value)} error={!!errors.applicationEmail} helperText={errors.applicationEmail} />
            <TextField label={t("Phone")} type="tel" value={f.phone} onChange={e => set("phone", e.target.value)} error={!!errors.phone} helperText={errors.phone} />
            <TextField label={t("Website")} value={f.website} onChange={e => set("website", e.target.value)} placeholder="https://" error={!!errors.website} helperText={errors.website} sx={{ gridColumn: { sm: "1 / -1" } }} />
          </Box>
        </FormCard>
        <FormCard title={t("Description")} icon={<Description />}>
          <RichText value={f.description} onChange={v => set("description", v)} />
        </FormCard>
        <FormCard title={t("Documents")} icon={<AttachFile />}>
          <DocumentsField value={f.documents} onChange={v => set("documents", v)} />
        </FormCard>
        <FormCard title={t("Images")} icon={<ImageIcon />}>
          <ImagesField value={f.images} onChange={v => set("images", v)} />
        </FormCard>
      </Box>
      <Box sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
        <FormCard title={t("Save")} icon={<Save />}>
          <Button fullWidth variant="contained" size="large" onClick={save} disabled={saving} startIcon={<Save />}>{t(id ? "Save changes" : "Create job")}</Button>
          {meta && (
            <Box sx={{ mt: 2, display: "grid", gap: 0.6, fontSize: 13, color: "text.secondary" }}>
              <span>{t("Created")}: {fmtDate(meta.createdAt, lang)}</span>
              <span>{t("Updated")}: {fmtDate(meta.updatedAt, lang)}</span>
            </Box>
          )}
        </FormCard>
      </Box>
    </Box>
  );
}
