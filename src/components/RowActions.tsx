"use client";
import { IconButton, Tooltip, Box } from "@mui/material";
import { Edit, Delete, RestoreFromTrash } from "@mui/icons-material";
import { useT } from "@/lib/i18n";

export default function RowActions({ deleted, onEdit, onDelete, onRestore, children }: { deleted?: boolean; onEdit?: () => void; onDelete?: () => void; onRestore?: () => void; children?: React.ReactNode }) {
  const { t } = useT();
  const stop = (fn?: () => void) => (e: React.MouseEvent) => { e.stopPropagation(); fn?.(); };
  return (
    <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }} onClick={e => e.stopPropagation()}>
      {deleted ? (
        onRestore && <Tooltip title={t("Restore")}><IconButton size="small" color="success" onClick={stop(onRestore)}><RestoreFromTrash fontSize="small" /></IconButton></Tooltip>
      ) : (
        <>
          {children}
          {onEdit && <Tooltip title={t("Edit")}><IconButton size="small" color="secondary" onClick={stop(onEdit)}><Edit fontSize="small" /></IconButton></Tooltip>}
          {onDelete && <Tooltip title={t("Delete")}><IconButton size="small" color="error" onClick={stop(onDelete)}><Delete fontSize="small" /></IconButton></Tooltip>}
        </>
      )}
    </Box>
  );
}
