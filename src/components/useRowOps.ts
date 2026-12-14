"use client";
import { api, errMsg } from "@/lib/api";
import { useNotify } from "@/lib/notify";
import { useT } from "@/lib/i18n";

/** Delete (soft) and restore with confirm + toast. */
export function useRowOps(endpoint: string, reload: () => void) {
  const { t } = useT();
  const { notify, confirm } = useNotify();
  const remove = async (id: string, name: string, message?: string) => {
    if (!(await confirm({ title: t("Delete “{name}”?", { name }), message: message || t("It is moved to the deleted items and can be restored."), confirmText: t("Delete"), danger: true }))) return;
    try { await api(`${endpoint}/${id}`, { method: "DELETE" }); notify(t("Deleted")); reload(); }
    catch (e) { notify(t(errMsg(e)), "error"); }
  };
  const restore = async (id: string) => {
    try { await api(`${endpoint}/${id}/restore`, { method: "POST" }); notify(t("Restored")); reload(); }
    catch (e) { notify(t(errMsg(e)), "error"); }
  };
  return { remove, restore };
}
