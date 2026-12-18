import Image from "next/image";
import { Box } from "@mui/material";

// The official logo, unchanged (background removed and trimmed; see the app's design/brand/abiazubi-logo-original.png)
const SRC = "/brand/logo-full.png";
const W = 1100, H = 241;

/**
 * The complete Abi Azubi logo incl. "Entdecke deine Region!" – the same image as in the app.
 * `onDark` puts it on a white card: the brand colours are made for light backgrounds.
 */
export default function Logo({ height = 48, onDark = false }: { height?: number; onDark?: boolean }) {
  const img = <Image src={SRC} alt="Abi Azubi – Entdecke deine Region!" width={Math.round((height * W) / H)} height={height} priority style={{ display: "block", height, width: "auto" }} />;
  if (!onDark) return img;
  return (
    <Box sx={{ display: "inline-flex", bgcolor: "#fff", borderRadius: "12px", px: 1.2, py: 0.9, boxShadow: "0 6px 18px -8px rgba(0,0,0,0.35)" }}>{img}</Box>
  );
}
