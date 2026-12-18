"use client";
import { alpha, createTheme } from "@mui/material/styles";

export const BRAND = { violet: "#AE599E", violetDark: "#8E3F8C", teal: "#00ABC7", tealDark: "#00788C", tealTint: "#E5F8FB", bg: "#F4F6FA" };

/** Shared surface tokens, so every card looks the same. */
export const SURFACE = {
  border: "#E9EDF3",
  shadow: "0 1px 2px rgba(16,24,40,0.04), 0 4px 16px -4px rgba(16,24,40,0.06)",
  shadowHover: "0 2px 4px rgba(16,24,40,0.05), 0 12px 32px -8px rgba(16,24,40,0.10)",
  ease: "cubic-bezier(.2,.8,.2,1)",
};

const ring = (c: string) => `0 0 0 4px ${alpha(c, 0.14)}`;

export const theme = createTheme({
  palette: {
    primary: { main: BRAND.violet, dark: BRAND.violetDark, contrastText: "#fff" },
    secondary: { main: BRAND.teal, dark: BRAND.tealDark, contrastText: "#fff" },
    success: { main: "#22A06B" },
    error: { main: "#E5484D" },
    warning: { main: "#F5A524" },
    info: { main: BRAND.teal },
    background: { default: BRAND.bg, paper: "#fff" },
    text: { primary: "#111827", secondary: "#6B7280" },
    divider: SURFACE.border,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "var(--font-poppins), Poppins, Arial, sans-serif",
    h4: { fontWeight: 700, letterSpacing: -0.6 },
    h5: { fontWeight: 700, letterSpacing: -0.3 },
    h6: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600, letterSpacing: 0.1 },
  },
  components: {
    MuiCssBaseline: { styleOverrides: { body: { WebkitFontSmoothing: "antialiased" } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 11, transition: `all .2s ${SURFACE.ease}`,
          "&.MuiButton-sizeMedium": { padding: "9px 20px", fontSize: 14 },
          "&.MuiButton-outlined.MuiButton-sizeMedium": { padding: "8px 19px" },
          "&.MuiButton-contained.MuiButton-colorPrimary": {
          background: `linear-gradient(180deg, #BC6CAD 0%, ${BRAND.violet} 55%, ${BRAND.violetDark} 100%)`,
          boxShadow: `0 1px 0 rgba(255,255,255,0.25) inset, 0 6px 16px -6px ${alpha(BRAND.violet, 0.7)}`,
          "&:hover": { transform: "translateY(-1px)", boxShadow: `0 1px 0 rgba(255,255,255,0.25) inset, 0 10px 22px -8px ${alpha(BRAND.violet, 0.8)}` },
          "&:active": { transform: "translateY(0)" },
            "&.Mui-disabled": { background: "#EEF1F5", boxShadow: "none" },
          },
          "&.MuiButton-outlined.MuiButton-colorInherit": { borderColor: SURFACE.border, backgroundColor: "#fff", "&:hover": { backgroundColor: "#F8FAFC" } },
          "&.MuiButton-outlined.MuiButton-colorSecondary": { borderColor: alpha(BRAND.teal, 0.35), backgroundColor: "#fff", "&:hover": { borderColor: BRAND.teal, backgroundColor: alpha(BRAND.teal, 0.05) } },
        },
      },
    },
    MuiIconButton: { styleOverrides: { root: { transition: `all .2s ${SURFACE.ease}` } } },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: { rounded: { borderRadius: 18 }, outlined: { borderColor: SURFACE.border } },
    },
    MuiCard: { styleOverrides: { root: { border: `1px solid ${SURFACE.border}`, boxShadow: SURFACE.shadow } } },
    MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
    MuiSelect: { defaultProps: { size: "small" } },
    MuiInputBase: { styleOverrides: { root: { fontSize: 14 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12, backgroundColor: "#FBFCFE",
          transition: `box-shadow .2s ${SURFACE.ease}, background-color .2s`,
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E3E8EF", transition: "border-color .2s" },
          "&:hover:not(.Mui-disabled) .MuiOutlinedInput-notchedOutline": { borderColor: "#C9D2DE" },
          "&.Mui-focused": { backgroundColor: "#fff", boxShadow: ring(BRAND.teal) },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: BRAND.teal, borderWidth: 1 },
          "&.Mui-error.Mui-focused": { boxShadow: ring("#E5484D") },
          "&.MuiInputBase-sizeSmall .MuiOutlinedInput-input:not(.MuiAutocomplete-input):not(.MuiInputBase-inputMultiline)": { padding: "11px 14px" },
          "&.MuiInputBase-adornedStart .MuiOutlinedInput-input": { paddingLeft: 0 },
          "&.MuiInputBase-adornedEnd .MuiOutlinedInput-input": { paddingRight: 0 },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { fontSize: 14, color: "#8A94A6", "&.Mui-focused": { color: BRAND.tealDark } },
        sizeSmall: { "&:not(.MuiInputLabel-shrink)": { transform: "translate(14px, 11px) scale(1)" } },
        shrink: { fontWeight: 500 },
      },
    },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 4, fontSize: 12 } } },
    MuiAutocomplete: {
      styleOverrides: { inputRoot: { "&.MuiInputBase-sizeSmall": { paddingTop: 7, paddingBottom: 7 } }, paper: { borderRadius: 14, boxShadow: SURFACE.shadowHover, border: `1px solid ${SURFACE.border}` } },
    },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 14, boxShadow: SURFACE.shadowHover, border: `1px solid ${SURFACE.border}` } } },
    MuiMenuItem: { styleOverrides: { root: { fontSize: 14, borderRadius: 8, margin: "2px 6px" } } },
    MuiSwitch: {
      styleOverrides: {
        root: { width: 44, height: 26, padding: 0, margin: 8 },
        switchBase: {
          padding: 3, transitionDuration: "250ms",
          "&.Mui-checked": { transform: "translateX(18px)", color: "#fff", "& + .MuiSwitch-track": { opacity: 1, border: 0 } },
          "&.Mui-checked.MuiSwitch-colorPrimary + .MuiSwitch-track": { backgroundColor: BRAND.violet },
          "&.Mui-checked.MuiSwitch-colorSecondary + .MuiSwitch-track": { backgroundColor: BRAND.teal },
        },
        thumb: { width: 20, height: 20, boxShadow: "0 2px 4px rgba(16,24,40,0.2)" },
        track: { borderRadius: 13, backgroundColor: "#D5DCE5", opacity: 1, transition: "background-color .25s" },
        sizeSmall: { width: 36, height: 22, "& .MuiSwitch-switchBase": { padding: 3, "&.Mui-checked": { transform: "translateX(14px)" } }, "& .MuiSwitch-thumb": { width: 16, height: 16 } },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12, fontSize: 13.5, alignItems: "center",
          "&.MuiAlert-standardInfo": { backgroundColor: alpha(BRAND.teal, 0.07), color: BRAND.tealDark, border: `1px solid ${alpha(BRAND.teal, 0.16)}`, "& .MuiAlert-icon": { color: BRAND.teal } },
          "&.MuiAlert-standardSuccess": { border: "1px solid rgba(34,160,107,0.2)" },
          "&.MuiAlert-standardWarning": { border: "1px solid rgba(245,165,36,0.25)" },
          "&.MuiAlert-standardError": { border: "1px solid rgba(229,72,77,0.2)" },
        },
      },
    },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 22, boxShadow: "0 24px 64px -12px rgba(16,24,40,0.25)" } } },
    MuiBackdrop: { styleOverrides: { root: { "&:not(.MuiBackdrop-invisible)": { backgroundColor: "rgba(15,23,42,0.45)", backdropFilter: "blur(3px)" } } } },
    MuiTooltip: { styleOverrides: { tooltip: { backgroundColor: "#111827", fontSize: 12, borderRadius: 8, padding: "6px 10px" } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "#F0F2F6" },
        head: { fontWeight: 600, color: "#6B7280", fontSize: 11.5, textTransform: "uppercase", letterSpacing: 0.6, background: "#F9FAFC" },
      },
    },
    MuiTableRow: { styleOverrides: { root: { transition: "background-color .15s", "&.MuiTableRow-hover:hover": { backgroundColor: "#F9FBFD" } } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 8 } } },
    MuiToggleButton: { styleOverrides: { root: { textTransform: "none", fontWeight: 600, borderColor: SURFACE.border } } },
  },
});
