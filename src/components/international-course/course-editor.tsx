"use client";

import { useState } from "react";
import { EditorContent, useEditor, useEditorState, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import { Bold, Italic, Underline, List, ListOrdered, IndentIncrease, IndentDecrease, Link2, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface EditorProps {
  label: string;
  value?: JSONContent;
  onChange: (document: JSONContent) => void;
}

export function CourseEditor({ label, value, onChange }: EditorProps) {
  const [tool, setTool] = useState<"link" | "image" | null>(null);
  const [url, setUrl] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false, blockquote: false, horizontalRule: false, strike: false,
        code: false, codeBlock: false, trailingNode: false,
        link: { openOnClick: false, autolink: false, linkOnPaste: false },
      }),
      ImageExtension,
    ],
    content: value,
    editorProps: {
      attributes: {
        "aria-label": label,
        role: "textbox",
        "aria-multiline": "true",
        class: "min-h-32 p-3 text-sm leading-relaxed focus:outline-none [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_a]:text-blue-600 [&_a]:underline [&_img]:max-h-64 [&_img]:max-w-full [overflow-wrap:anywhere]",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getJSON()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => editor?.getAttributes("link").href as string | undefined,
  });

  if (!editor) return <div className="h-44 rounded-lg border bg-muted/30" />;
  const actions = [
    { name: "Bold", icon: Bold, run: () => editor.chain().focus().toggleBold().run() },
    { name: "Italic", icon: Italic, run: () => editor.chain().focus().toggleItalic().run() },
    { name: "Underline", icon: Underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { name: "Bullet list", icon: List, run: () => editor.chain().focus().toggleBulletList().run() },
    { name: "Numbered list", icon: ListOrdered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { name: "Outdent", icon: IndentDecrease, run: () => editor.chain().focus().liftListItem("listItem").run() },
    { name: "Indent", icon: IndentIncrease, run: () => editor.chain().focus().sinkListItem("listItem").run() },
    { name: "Link", icon: Link2, run: () => { setUrl(active || ""); setTool("link"); } },
    { name: "Image", icon: ImagePlus, run: () => { setUrl(""); setTool("image"); } },
  ];

  function insert() {
    if (!editor || !tool) return;
    const href = url.trim();
    if (tool === "image") {
      editor.chain().focus().setImage({ src: href }).run();
    } else if (editor.state.selection.empty && !active) {
      editor.chain().focus().insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setTool(null);
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-background focus-within:ring-2 focus-within:ring-ring/30">
      <div role="group" aria-label={label + " formatting"} className="flex flex-wrap gap-1 border-b bg-muted/40 p-1">
        {actions.map(({ name, run, icon: Icon }) => (
          <Button type="button" variant="ghost" key={name} className="size-8" size="icon"
            aria-label={name} title={name} onMouseDown={event => event.preventDefault()} onClick={run}>
            <Icon />
          </Button>
        ))}
      </div>
      {tool && (
        <div className="flex flex-wrap items-center gap-2 border-b p-2">
          <Input type="url" className="min-w-40 flex-1" aria-label={tool + " URL"} placeholder="https://"
            value={url} onChange={event => setUrl(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (event.currentTarget.validity.valid && /^https?:\/\//i.test(url)) insert();
              }
            }} />
          <Button type="button" size="sm" disabled={!/^https?:\/\/[^\s]+$/i.test(url)} onClick={insert}>Insert</Button>
          {active && tool === "link" && (
            <Button type="button" variant="outline" size="sm" onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              setTool(null);
            }}>Unlink</Button>
          )}
          <Button type="button" size="sm" variant="ghost" onClick={() => setTool(null)}>Cancel</Button>
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
