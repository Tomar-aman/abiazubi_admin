"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { Alert, Snackbar, Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from "@mui/material";
import { useT } from "./i18n";

type Kind = "success" | "error" | "info" | "warning";
interface ConfirmOpts { title: string; message?: string; confirmText?: string; danger?: boolean }
interface Ctx { notify: (msg: string, kind?: Kind) => void; confirm: (o: ConfirmOpts) => Promise<boolean> }
const NotifyContext = createContext<Ctx>(null as unknown as Ctx);

export function NotifyProvider({ children }: { children: React.ReactNode }) {
  const { t } = useT();
  const [snack, setSnack] = useState<{ msg: string; kind: Kind; key: number } | null>(null);
  const [dlg, setDlg] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);

  const notify = useCallback((msg: string, kind: Kind = "success") => setSnack({ msg, kind, key: Date.now() }), []);
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>(resolve => setDlg({ ...o, resolve })), []);
  const close = (v: boolean) => { dlg?.resolve(v); setDlg(null); };

  return (
    <NotifyContext.Provider value={{ notify, confirm }}>
      {children}
      <Snackbar key={snack?.key} open={!!snack} autoHideDuration={4000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack?.kind || "success"} variant="filled" onClose={() => setSnack(null)} sx={{ minWidth: 280 }}>{snack?.msg}</Alert>
      </Snackbar>
      <Dialog open={!!dlg} onClose={() => close(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{dlg?.title}</DialogTitle>
        {dlg?.message && <DialogContent><Typography color="text.secondary">{dlg.message}</Typography></DialogContent>}
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => close(false)} color="inherit">{t("Cancel")}</Button>
          <Button onClick={() => close(true)} variant="contained" color={dlg?.danger ? "error" : "primary"}>{dlg?.confirmText || t("Confirm")}</Button>
        </DialogActions>
      </Dialog>
    </NotifyContext.Provider>
  );
}

export const useNotify = () => useContext(NotifyContext);
