"use client";
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, LinearProgress, Typography, Alert } from "@mui/material";
import { useT } from "@/lib/i18n";

export interface Col<T> { key: string; label: string; render: (row: T) => React.ReactNode; width?: number | string; align?: "left" | "right" | "center" }

export default function DataTable<T extends { _id: string }>(p: {
  cols: Col<T>[]; rows: T[]; total: number; page: number; limit: number; loading: boolean; error?: string;
  onPage: (n: number) => void; onLimit: (n: number) => void; toolbar?: React.ReactNode; onRowClick?: (row: T) => void; empty?: string;
}) {
  const { t } = useT();
  return (
    <Paper sx={{ border: "1px solid #E2E8F0", overflow: "hidden" }}>
      {p.toolbar}
      <Box sx={{ height: 3 }}>{p.loading && <LinearProgress color="secondary" />}</Box>
      {p.error && <Alert severity="error" sx={{ m: 2 }}>{t(p.error)}</Alert>}
      <TableContainer>
        <Table size="medium">
          <TableHead>
            <TableRow>{p.cols.map(c => <TableCell key={c.key} align={c.align} sx={{ width: c.width, whiteSpace: "nowrap" }}>{t(c.label)}</TableCell>)}</TableRow>
          </TableHead>
          <TableBody>
            {p.rows.map(r => (
              <TableRow key={r._id} hover onClick={p.onRowClick ? () => p.onRowClick!(r) : undefined} sx={{ cursor: p.onRowClick ? "pointer" : undefined }}>
                {p.cols.map(c => <TableCell key={c.key} align={c.align}>{c.render(r)}</TableCell>)}
              </TableRow>
            ))}
            {!p.loading && !p.rows.length && (
              <TableRow><TableCell colSpan={p.cols.length}><Typography color="text.secondary" sx={{ py: 5, textAlign: "center" }}>{p.empty || t("Nothing found")}</Typography></TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div" count={p.total} page={p.page} rowsPerPage={p.limit} rowsPerPageOptions={[10, 20, 50, 100]}
        onPageChange={(_, n) => p.onPage(n)} onRowsPerPageChange={e => p.onLimit(parseInt(e.target.value, 10))}
        labelRowsPerPage={t("Rows per page")} labelDisplayedRows={({ from, to, count }) => `${from}–${to} ${t("of")} ${count}`}
      />
    </Paper>
  );
}
