export function Figure({ svg }: { svg?: string }) {
  if (!svg) return null;
  return (
    <div
      className="mt-3 overflow-x-auto rounded-xl border border-[#e6e0d4] bg-[#fffdf8] p-2"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
