"use client";
import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Box, IconButton, Divider, Tooltip } from "@mui/material";
import { FormatBold, FormatItalic, FormatUnderlined, FormatListBulleted, FormatListNumbered, Title, Link as LinkIcon, Undo, Redo } from "@mui/icons-material";
import { useT } from "@/lib/i18n";

function B({ title, on, active, children }: { title: string; on: () => void; active?: boolean; children: React.ReactNode }) {
  return (
    <Tooltip title={title}><IconButton size="small" onClick={on} sx={{ borderRadius: 1.5, color: active ? "#0096A4" : "#4A5568", bgcolor: active ? "#E6F6F7" : "transparent" }}>{children}</IconButton></Tooltip>
  );
}

export default function RichText({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const { t } = useT();
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [3] }, link: { openOnClick: false, autolink: true } })],
    content: value || "",
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  // load content that arrives after the first render (edit pages)
  useEffect(() => {
    if (editor && value !== editor.getHTML() && !editor.isFocused) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [value, editor]);

  const link = () => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href || "";
    const url = window.prompt(t("Link"), prev);
    if (url === null) return;
    if (!url) editor.chain().focus().unsetLink().run();
    else editor.chain().focus().setLink({ href: /^https?:|^mailto:|^tel:/.test(url) ? url : "https://" + url }).run();
  };

  return (
    <Box className="rte" sx={{ border: "1px solid #CBD5E0", borderRadius: 2, overflow: "hidden", "&:focus-within": { borderColor: "#0096A4", boxShadow: "0 0 0 1px #0096A4" } }}>
      <Box sx={{ display: "flex", gap: 0.3, p: 0.8, borderBottom: "1px solid #E2E8F0", bgcolor: "#F7FAFC", flexWrap: "wrap" }}>
        <B title={t("Bold")} on={() => editor?.chain().focus().toggleBold().run()} active={editor?.isActive("bold")}><FormatBold fontSize="small" /></B>
        <B title={t("Italic")} on={() => editor?.chain().focus().toggleItalic().run()} active={editor?.isActive("italic")}><FormatItalic fontSize="small" /></B>
        <B title={t("Underline")} on={() => editor?.chain().focus().toggleUnderline().run()} active={editor?.isActive("underline")}><FormatUnderlined fontSize="small" /></B>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <B title={t("Heading")} on={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} active={editor?.isActive("heading")}><Title fontSize="small" /></B>
        <B title={t("Bullet list")} on={() => editor?.chain().focus().toggleBulletList().run()} active={editor?.isActive("bulletList")}><FormatListBulleted fontSize="small" /></B>
        <B title={t("Numbered list")} on={() => editor?.chain().focus().toggleOrderedList().run()} active={editor?.isActive("orderedList")}><FormatListNumbered fontSize="small" /></B>
        <B title={t("Link")} on={link} active={editor?.isActive("link")}><LinkIcon fontSize="small" /></B>
        <Box sx={{ flex: 1 }} />
        <B title={t("Undo")} on={() => editor?.chain().focus().undo().run()}><Undo fontSize="small" /></B>
        <B title={t("Redo")} on={() => editor?.chain().focus().redo().run()}><Redo fontSize="small" /></B>
      </Box>
      <EditorContent editor={editor} />
    </Box>
  );
}
