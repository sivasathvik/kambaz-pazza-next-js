"use client";
// Shared rich text editor (used by P2's NewPostForm and P3's PostView/Answers).
// Quill touches `window`, so it is loaded on the client only (ssr: false).
// Per the Next.js 16 docs, ssr: false must live inside a Client Component, which is why
// this file is "use client" and does the dynamic() call itself.
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <div className="form-control">Loading editor...</div>,
});

// Quill leaves "<p><br></p>" (or similar) when the editor is cleared.
// Use this for required-field checks.
export const isEditorEmpty = (html?: string | null) =>
  !html ||
  html
    .replace(/<(.|\n)*?>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim().length === 0;

export default function RichTextEditor({
  value,
  onChange,
  id,
  placeholder,
}: {
  value: string;
  onChange: (html: string) => void;
  id?: string;
  placeholder?: string;
}) {
  return (
    <div id={id}>
      {/* useSemanticHTML={false}: Quill 2's semantic HTML turns every space into
          &nbsp;, so saved text could never wrap. Plain editor HTML keeps real spaces. */}
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        useSemanticHTML={false}
      />
    </div>
  );
}
