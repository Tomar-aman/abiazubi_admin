"use client";
import { IconButton, Tooltip, Box } from "@mui/material";
import { EditOutlined, DeleteOutlined, RestoreFromTrash } from "@mui/icons-material";
import { useT } from "@/lib/i18n";

/** Soft square icon buttons. Extra actions passed as children get the same look. */
export default function RowActions({ deleted, onEdit, onDelete, onRestore, children }: { deleted?: boolean; onEdit?: () => void; onDelete?: () => void; onRestore?: () => void; children?: React.ReactNode }) {
  const { t } = useT();
  const stop = (fn?: () => void) => (e: React.MouseEvent) => { e.stopPropagation(); fn?.(); };
  return (
    <Box
      onClick={e => e.stopPropagation()}
      sx={{
        display: "inline-flex", gap: 0.6, justifyContent: "flex-end", whiteSpace: "nowrap",
        "& .MuiIconButton-root": {
          width: 32, height: 32, borderRadius: "9px", color: "#64748B", bgcolor: "#fff", border: "1px solid #E9EDF3",
          transition: "all .18s cubic-bezier(.2,.8,.2,1)",
          "& svg": { fontSize: 17 },
          "&:hover": { color: "#0096A4", borderColor: "rgba(0,150,164,0.35)", bgcolor: "rgba(0,150,164,0.06)", transform: "translateY(-1px)" },
        },
        "& .ra-delete:hover": { color: "#E5484D", borderColor: "rgba(229,72,77,0.35)", bgcolor: "rgba(229,72,77,0.06)" },
        "& .ra-restore": { color: "#22A06B" },
        "& .ra-restore:hover": { color: "#17804F", borderColor: "rgba(34,160,107,0.35)", bgcolor: "rgba(34,160,107,0.06)" },
      }}
    >
      {deleted ? (
        onRestore && <Tooltip title={t("Restore")}><IconButton className="ra-restore" onClick={stop(onRestore)}><RestoreFromTrash /></IconButton></Tooltip>
      ) : (
        <>
          {children}
          {onEdit && <Tooltip title={t("Edit")}><IconButton onClick={stop(onEdit)}><EditOutlined /></IconButton></Tooltip>}
          {onDelete && <Tooltip title={t("Delete")}><IconButton className="ra-delete" onClick={stop(onDelete)}><DeleteOutlined /></IconButton></Tooltip>}
        </>
      )}
    </Box>
  );
}
