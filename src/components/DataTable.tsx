"use client";
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, LinearProgress, Typography, Alert, Skeleton } from "@mui/material";
import { Inbox } from "@mui/icons-material";
import { useT } from "@/lib/i18n";
import { SURFACE } from "@/theme";

export interface Col<T> { key: string; label: string; render: (row: T) => React.ReactNode; width?: number | string; align?: "left" | "right" | "center" }

export default function DataTable<T extends { _id: string }>(p: {
  cols: Col<T>[]; rows: T[]; total: number; page: number; limit: number; loading: boolean; error?: string;
  onPage: (n: number) => void; onLimit: (n: number) => void; toolbar?: React.ReactNode; onRowClick?: (row: T) => void; empty?: string;
}) {
  const { t } = useT();
  const firstLoad = p.loading && !p.rows.length;
  return (
    <Paper sx={{ border: `1px solid ${SURFACE.border}`, boxShadow: SURFACE.shadow, overflow: "hidden" }}>
      {p.toolbar}
      <Box sx={{ height: 2 }}>{p.loading && <LinearProgress color="secondary" sx={{ height: 2 }} />}</Box>
      {p.error && <Alert severity="error" sx={{ m: 2 }}>{t(p.error)}</Alert>}
      <TableContainer>
        <Table sx={{
          "& .MuiTableCell-root": { px: 2 }, "& .MuiTableCell-root:first-of-type": { pl: 2.5 }, "& .MuiTableCell-root:last-of-type": { pr: 2.5 },
          "& .MuiTableCell-head": { py: 1.4, borderBottom: `1px solid ${SURFACE.border}` },
          "& .MuiTableBody-root .MuiTableCell-root": { py: 1.6 },
          "& .MuiTableBody-root .MuiTableRow-root:last-of-type .MuiTableCell-root": { borderBottom: 0 },
        }}>
          <TableHead>
            <TableRow>{p.cols.map(c => <TableCell key={c.key} align={c.align} sx={{ width: c.width, whiteSpace: "nowrap" }}>{t(c.label)}</TableCell>)}</TableRow>
          </TableHead>
          <TableBody>
            {firstLoad && [0, 1, 2].map(i => (
              <TableRow key={i}>{p.cols.map(c => <TableCell key={c.key}><Skeleton variant="rounded" height={18} sx={{ borderRadius: 2 }} /></TableCell>)}</TableRow>
            ))}
            {p.rows.map(r => (
              <TableRow key={r._id} hover onClick={p.onRowClick ? () => p.onRowClick!(r) : undefined} sx={{ cursor: p.onRowClick ? "pointer" : undefined }}>
                {p.cols.map(c => <TableCell key={c.key} align={c.align}>{c.render(r)}</TableCell>)}
              </TableRow>
            ))}
            {!p.loading && !p.rows.length && (
              <TableRow>
                <TableCell colSpan={p.cols.length} sx={{ py: "56px !important" }}>
                  <Box sx={{ display: "grid", placeItems: "center", gap: 1.2, textAlign: "center" }}>
                    <Box sx={{ width: 56, height: 56, borderRadius: "16px", display: "grid", placeItems: "center", bgcolor: "#F3F6F9", color: "#A0AAB8" }}><Inbox /></Box>
                    <Typography sx={{ fontWeight: 600, fontSize: 15 }}>{p.empty || t("Nothing found")}</Typography>
                    <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{t("Try a different search or filter.")}</Typography>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div" count={p.total} page={p.page} rowsPerPage={p.limit} rowsPerPageOptions={[10, 20, 50, 100]}
        onPageChange={(_, n) => p.onPage(n)} onRowsPerPageChange={e => p.onLimit(parseInt(e.target.value, 10))}
        labelRowsPerPage={t("Rows per page")} labelDisplayedRows={({ from, to, count }) => `${from}–${to} ${t("of")} ${count}`}
        sx={{
          borderTop: `1px solid ${SURFACE.border}`, bgcolor: "#FAFBFD", color: "text.secondary",
          "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": { fontSize: 13 },
          "& .MuiTablePagination-actions .MuiIconButton-root": { border: `1px solid ${SURFACE.border}`, borderRadius: "10px", bgcolor: "#fff", ml: 0.8, width: 32, height: 32 },
        }}
      />
    </Paper>
  );
}
