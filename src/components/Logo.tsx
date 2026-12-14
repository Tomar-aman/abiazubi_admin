import { Box } from "@mui/material";
import { BRAND } from "@/theme";

export default function Logo({ size = 22, light = false }: { size?: number; light?: boolean }) {
  return (
    <Box component="span" sx={{ fontWeight: 800, fontSize: size, letterSpacing: -0.4, color: light ? "#fff" : "#1A202C", whiteSpace: "nowrap" }}>
      Uni<Box component="span" sx={{ color: BRAND.orange }}>Regional</Box>
    </Box>
  );
}
