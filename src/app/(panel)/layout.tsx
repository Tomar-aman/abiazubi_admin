"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AppBar, Avatar, Box, CircularProgress, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem, Toolbar, Typography, useMediaQuery } from "@mui/material";
import { Dashboard, Badge, Business, Work, Label, Factory, LocationCity, AdminPanelSettings, Settings, Menu as MenuIcon, Logout, Storefront, ContactPhone, MarkEmailUnread, Sell, Gavel, TextFields, Info } from "@mui/icons-material";
import Logo from "@/components/Logo";
import LangToggle from "@/components/LangToggle";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { initials } from "@/lib/format";
import { BRAND } from "@/theme";

const W = 260;
type Item = { href: string; label: string; icon: React.ReactNode; section?: string };

const SUPER: Item[] = [
  { href: "/dashboard", label: "Dashboard", icon: <Dashboard /> },
  { href: "/accounts", label: "Company accounts", icon: <Badge /> },
  { href: "/companies", label: "Companies", icon: <Business /> },
  { href: "/jobs", label: "Jobs", icon: <Work /> },
  { href: "/job-types", label: "Job types", icon: <Label /> },
  { href: "/industries", label: "Industries", icon: <Factory /> },
  { href: "/cities", label: "Cities", icon: <LocationCity /> },
  // texts of the app screens – super admin only
  { href: "/app-screens/texts", label: "Screen texts", icon: <TextFields />, section: "App screens" },
  { href: "/app-screens/contact", label: "Contact page", icon: <ContactPhone />, section: "App screens" },
  { href: "/app-screens/pricing", label: "Pricing", icon: <Sell />, section: "App screens" },
  { href: "/app-screens/legal", label: "Privacy & terms", icon: <Gavel />, section: "App screens" },
  { href: "/app-screens/imprint", label: "Imprint", icon: <Info />, section: "App screens" },
  { href: "/contact-queries", label: "Queries", icon: <MarkEmailUnread />, section: "System" },
  { href: "/admins", label: "Admins", icon: <AdminPanelSettings />, section: "System" },
  { href: "/settings", label: "Settings", icon: <Settings />, section: "System" },
];
const COMPANY: Item[] = [
  { href: "/my-company", label: "My company", icon: <Storefront /> },
  { href: "/jobs", label: "My jobs", icon: <Work /> },
  { href: "/settings", label: "Settings", icon: <Settings /> },
];
const allowed = (items: Item[], path: string) => items.some(i => (path === i.href || path.startsWith(i.href + "/")));

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { t } = useT();
  const router = useRouter();
  const path = usePathname();
  const wide = useMediaQuery("(min-width:1000px)");
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const items = user?.role === "superadmin" ? SUPER : COMPANY;
  const [unread, setUnread] = useState(0);

  // unread contact queries badge – refreshed on every navigation and when the queries page changes something
  useEffect(() => {
    if (user?.role !== "superadmin") return;
    const load = () => api<{ count: number }>("/api/contact-queries/unread-count").then(r => setUnread(r.count)).catch(() => undefined);
    load();
    window.addEventListener("ur:queries", load);
    return () => window.removeEventListener("ur:queries", load);
  }, [user, path]);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (!allowed(items, path)) router.replace(user.role === "superadmin" ? "/dashboard" : "/my-company");
  }, [user, loading, path, items, router]);

  if (loading || !user || !allowed(items, path)) {
    return <Box sx={{ display: "grid", placeItems: "center", height: "100vh" }}><CircularProgress color="secondary" /></Box>;
  }

  const nav = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", background: `linear-gradient(180deg, ${BRAND.tealDark}, #00444C)`, color: "#fff" }}>
      <Box sx={{ px: 2.5, py: 2.2 }}><Logo onDark height={42} /></Box>
      <List sx={{ px: 1.5, pt: 1, flex: 1, overflowY: "auto" }}>
        {items.map((it, i) => (
          <Box key={it.href}>
          {it.section && it.section !== items[i - 1]?.section && (
            <Typography sx={{ px: 1.5, pt: 2.2, pb: 0.8, fontSize: 10.5, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: "rgba(255,255,255,0.45)" }}>{t(it.section)}</Typography>
          )}
          <ListItemButton
            component={Link}
            href={it.href}
            onClick={() => setOpen(false)}
            selected={path === it.href || path.startsWith(it.href + "/")}
            sx={{
              position: "relative", borderRadius: "12px", mb: 0.5, py: 1.1, color: "rgba(255,255,255,0.72)",
              transition: "all .2s cubic-bezier(.2,.8,.2,1)",
              "& .MuiListItemIcon-root": { transition: "color .2s" },
              "&::before": { content: '""', position: "absolute", left: -12, top: "22%", bottom: "22%", width: 4, borderRadius: "0 4px 4px 0", bgcolor: BRAND.orange, opacity: 0, transition: "opacity .2s" },
              "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "rgba(255,255,255,0.12)", color: "#fff", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)", "& .MuiListItemIcon-root": { color: BRAND.orange }, "&::before": { opacity: 1 } },
              "&:hover": { bgcolor: "rgba(255,255,255,0.06)", color: "#fff" },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>{it.icon}</ListItemIcon>
            <ListItemText primary={t(it.label)} slotProps={{ primary: { sx: { fontSize: 14, fontWeight: 600 } } }} />
            {it.href === "/contact-queries" && unread > 0 && (
              <Box component="span" sx={{ minWidth: 22, height: 22, px: 0.8, borderRadius: 11, bgcolor: BRAND.orange, color: "#fff", fontSize: 11, fontWeight: 700, display: "grid", placeItems: "center" }}>{unread > 99 ? "99+" : unread}</Box>
            )}
          </ListItemButton>
          </Box>
        ))}
      </List>
      <Typography sx={{ px: 3, py: 2, fontSize: 11, opacity: 0.5 }}>Abi Azubi Admin</Typography>
    </Box>
  );

  const display = user.role === "company" ? user.company?.name || user.email : user.name || user.email;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {wide ? (
        <Drawer variant="permanent" sx={{ width: W, flexShrink: 0, "& .MuiDrawer-paper": { width: W, border: 0 } }}>{nav}</Drawer>
      ) : (
        <Drawer open={open} onClose={() => setOpen(false)} sx={{ "& .MuiDrawer-paper": { width: W, border: 0 } }}>{nav}</Drawer>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <AppBar position="sticky" color="inherit" sx={{ bgcolor: "rgba(255,255,255,0.9)", backdropFilter: "blur(8px)", borderBottom: "1px solid #E9EDF3" }} elevation={0}>
          <Toolbar sx={{ gap: 1.5 }}>
            {!wide && <IconButton onClick={() => setOpen(true)} edge="start"><MenuIcon /></IconButton>}
            <Box sx={{ flex: 1 }} />
            <LangToggle />
            <Box onClick={e => setAnchor(e.currentTarget)} sx={{ display: "flex", alignItems: "center", gap: 1.2, cursor: "pointer", px: 1, py: 0.5, borderRadius: 2, "&:hover": { bgcolor: "#F7FAFC" } }}>
              <Avatar sx={{ width: 34, height: 34, bgcolor: BRAND.teal, fontSize: 13, fontWeight: 700 }}>{initials(display)}</Avatar>
              <Box sx={{ display: { xs: "none", sm: "block" }, lineHeight: 1.2 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 700, maxWidth: 200 }} noWrap>{display}</Typography>
                <Typography sx={{ fontSize: 11, color: "text.secondary" }}>{t(user.role === "superadmin" ? "Super admin" : "Company")}</Typography>
              </Box>
            </Box>
            <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
              <Box sx={{ px: 2, py: 1 }}><Typography sx={{ fontSize: 12, color: "text.secondary" }}>{user.email}</Typography></Box>
              <Divider />
              <MenuItem component={Link} href="/settings" onClick={() => setAnchor(null)}><Settings fontSize="small" sx={{ mr: 1.5 }} />{t("Settings")}</MenuItem>
              <MenuItem onClick={() => { setAnchor(null); logout(); router.replace("/login"); }}><Logout fontSize="small" sx={{ mr: 1.5 }} />{t("Log out")}</MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ p: { xs: 2, md: 3.5 }, maxWidth: 1400, mx: "auto" }}>{children}</Box>
      </Box>
    </Box>
  );
}
