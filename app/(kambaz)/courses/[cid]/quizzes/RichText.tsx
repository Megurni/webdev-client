"use client";
import { useEffect, useRef } from "react";
import { safeRichText } from "./format";
export default function RichText({ value, onChange, label = "Description" }: { value: string; onChange: (value: string) => void; label?: string }) {
  const editor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (editor.current && document.activeElement !== editor.current) editor.current.innerHTML = safeRichText(value);
  }, [value]);
  return <div className="rounded border border-neutral-300">
    <div className="flex flex-wrap gap-2 border-b bg-neutral-50 p-2" role="toolbar" aria-label={`${label} formatting`}>
      {[["bold", "Bold"], ["italic", "Italic"], ["insertUnorderedList", "Bullet list"], ["insertOrderedList", "Numbered list"]].map(([command, label]) => <button key={command} type="button" className="rounded border bg-white px-3 py-1 text-sm" onMouseDown={e => e.preventDefault()} onClick={() => { editor.current?.focus(); document.execCommand(command); onChange(editor.current?.innerHTML ?? ""); }}>{label}</button>)}
    </div>
    <div ref={editor} id={`quiz-${label.toLowerCase()}`} role="textbox" aria-label={label} aria-multiline="true" contentEditable suppressContentEditableWarning className="min-h-36 p-3 outline-red-600 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6" onInput={e => onChange(e.currentTarget.innerHTML)} />
  </div>;
}
