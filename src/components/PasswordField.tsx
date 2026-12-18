"use client";
import { useState } from "react";
import { IconButton, InputAdornment, TextField, TextFieldProps } from "@mui/material";
import { VisibilityOutlined, VisibilityOffOutlined } from "@mui/icons-material";

export default function PasswordField({ startAdornment, ...props }: TextFieldProps & { startAdornment?: React.ReactNode }) {
  const [show, setShow] = useState(false);
  return (
    <TextField
      {...props}
      type={show ? "text" : "password"}
      slotProps={{
        ...props.slotProps,
        input: {
          startAdornment,
          endAdornment: (
            <InputAdornment position="end">
              <IconButton size="small" onClick={() => setShow(s => !s)} edge="end" tabIndex={-1} sx={{ color: "#9AA4B2", "&:hover": { color: "#0096A4", bgcolor: "rgba(0,150,164,0.08)" } }}>
                {show ? <VisibilityOffOutlined sx={{ fontSize: 19 }} /> : <VisibilityOutlined sx={{ fontSize: 19 }} />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
