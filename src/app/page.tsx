"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "@/lib/auth";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    router.replace(!user ? "/login" : user.role === "superadmin" ? "/dashboard" : "/my-company");
  }, [user, loading, router]);
  return <Box sx={{ display: "grid", placeItems: "center", height: "100vh" }}><CircularProgress color="secondary" /></Box>;
}
