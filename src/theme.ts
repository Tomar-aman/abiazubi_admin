"use client";
import { createTheme } from "@mui/material/styles";

export const BRAND = { orange: "#F1841D", orangeDark: "#E46F05", teal: "#0096A4", tealDark: "#005C66", tealTint: "#E6F6F7", bg: "#F5F7FA" };

export const theme = createTheme({
  palette: {
    primary: { main: BRAND.orange, dark: BRAND.orangeDark, contrastText: "#fff" },
    secondary: { main: BRAND.teal, dark: BRAND.tealDark, contrastText: "#fff" },
    success: { main: "#38A169" },
    error: { main: "#E53E3E" },
    background: { default: BRAND.bg, paper: "#fff" },
    text: { primary: "#1A202C", secondary: "#718096" },
    divider: "#E2E8F0",
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "var(--font-poppins), Poppins, Arial, sans-serif",
    h4: { fontWeight: 800, letterSpacing: -0.3 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 10, boxShadow: "none", "&.MuiButton-containedPrimary": { boxShadow: "0 6px 16px rgba(241,132,29,0.28)" } } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 16 } }, defaultProps: { elevation: 0 } },
    MuiCard: { styleOverrides: { root: { border: "1px solid #E2E8F0" } } },
    MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
    MuiSelect: { defaultProps: { size: "small" } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600, color: "#718096", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.4, background: "#F7FAFC" } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
  },
});
