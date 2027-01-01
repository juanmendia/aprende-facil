"use client";

import katex from "katex";

function render(text: string) {
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$]+\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith("$$") && part.endsWith("$$")) {
        return katex.renderToString(part.slice(2, -2), { throwOnError: false, displayMode: true });
      }
      if (part.startsWith("$") && part.endsWith("$")) {
        return katex.renderToString(part.slice(1, -1), { throwOnError: false, displayMode: false });
      }
      return part
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br />");
    })
    .join("");
}

export function MathText({ text, className }: { text: string; className?: string }) {
  return <div className={`max-w-full overflow-x-auto ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: render(text) }} />;
}
