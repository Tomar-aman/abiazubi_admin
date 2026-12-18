"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Box, IconButton, Link, Tooltip, Typography } from "@mui/material";
import { PlayArrow, OpenInNew, ErrorOutlined, Close } from "@mui/icons-material";
import { useT } from "@/lib/i18n";
import { SURFACE } from "@/theme";

/** Video id from watch?v=, youtu.be/, shorts/, embed/, live/ links. */
export function youTubeId(url: string): string | null {
  const s = url.trim();
  if (!s) return null;
  const m =
    s.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i) ||
    s.match(/^([A-Za-z0-9_-]{11})$/);
  return m ? m[1] : null;
}

const titles = new Map<string, string>(); // oEmbed titles, per page load

/**
 * Preview under a YouTube link field: thumbnail + title (YouTube oEmbed);
 * click plays the video right here (youtube-nocookie embed). Invalid links show a hint.
 */
export default function YouTubePreview({ url }: { url: string }) {
  const { t } = useT();
  const id = youTubeId(url);
  const [loaded, setLoaded] = useState<{ id: string; title: string } | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(() => {
    if (!id || titles.has(id)) return;
    const ctl = new AbortController();
    const h = setTimeout(() => {
      fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: ctl.signal })
        .then(r => (r.ok ? r.json() : null))
        .then(d => { const title = d?.title || ""; titles.set(id, title); setLoaded({ id, title }); })
        .catch(() => undefined);
    }, 400); // wait until typing stops
    return () => { clearTimeout(h); ctl.abort(); };
  }, [id]);

  if (!url.trim()) return null;
  if (!id) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, color: "#B7791F", fontSize: 12.5, mt: -0.5 }}>
        <ErrorOutlined sx={{ fontSize: 16 }} />{t("No preview: this is not a valid YouTube link.")}
      </Box>
    );
  }

  const title = (loaded?.id === id ? loaded.title : titles.get(id)) || "";
  const watch = `https://www.youtube.com/watch?v=${id}`;
  return (
    <Box sx={{ display: "flex", gap: 1.5, alignItems: "flex-start", p: 1.2, borderRadius: "12px", border: `1px solid ${SURFACE.border}`, bgcolor: "#FAFBFD" }}>
      <Box sx={{ position: "relative", width: { xs: 160, sm: 240 }, aspectRatio: "16 / 9", borderRadius: "9px", overflow: "hidden", flexShrink: 0, bgcolor: "#000" }}>
        {playing === id ? (
          <Box component="iframe" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title || "YouTube"}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen sx={{ border: 0, width: "100%", height: "100%", display: "block" }} />
        ) : (
          <Box component="button" type="button" onClick={() => setPlaying(id)} aria-label={t("Play video")}
            sx={{ all: "unset", cursor: "pointer", position: "absolute", inset: 0, display: "grid", placeItems: "center", "&:hover .play": { transform: "scale(1.08)" } }}>
            <Image src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" fill unoptimized sizes="240px" style={{ objectFit: "cover" }} />
            <Box className="play" sx={{ position: "relative", width: 46, height: 32, borderRadius: "9px", bgcolor: "#FF0000", color: "#fff", display: "grid", placeItems: "center", transition: "transform .15s", boxShadow: "0 4px 12px rgba(0,0,0,0.35)" }}>
              <PlayArrow />
            </Box>
          </Box>
        )}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1, pt: 0.3 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 600, lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {title || t("YouTube video")}
        </Typography>
        <Link href={watch} target="_blank" rel="noopener noreferrer" underline="hover" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, mt: 0.6, fontSize: 12.5, color: "text.secondary" }}>
          {t("Open on YouTube")} <OpenInNew sx={{ fontSize: 14 }} />
        </Link>
      </Box>
      {playing === id && (
        <Tooltip title={t("Stop")}><IconButton size="small" onClick={() => setPlaying(null)}><Close fontSize="small" /></IconButton></Tooltip>
      )}
    </Box>
  );
}
