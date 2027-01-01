"use client";

import { useMemo, useState } from "react";
import schools from "@/data/schools-lpa.json";

const HELP = "Opcional. Si otros chicos de tu colegio ya subieron pruebas, vas a poder verlas para practicar.";

export function SchoolSelect({
  province,
  value,
  onChange,
  name = "school",
}: {
  province: string;
  value: string;
  onChange: (value: string) => void;
  name?: string;
}) {
  const [query, setQuery] = useState(value);
  const options = useMemo(() => {
    if (province !== "LPA") return [];
    const needle = query.trim().toLowerCase();
    return schools.schools
      .filter((school) => !needle || `${school.name} ${school.locality}`.toLowerCase().includes(needle))
      .slice(0, 40);
  }, [province, query]);

  return (
    <label className="block text-sm">
      Colegio
      <input
        name={name}
        className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] bg-paper px-3 py-3"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          onChange(event.target.value);
        }}
        placeholder={province === "LPA" ? "Buscá el colegio" : "Próximamente"}
        disabled={province !== "LPA"}
        autoComplete="off"
      />
      {province === "LPA" && query && options.length > 0 && value !== options.find((school) => school.name === value)?.name && (
        <ul className="relative z-10 mt-1 max-h-48 w-full overflow-auto rounded-xl border border-[#e6e0d4] bg-card shadow-sm">
          {options.map((school) => (
            <li key={school.id}>
              <button
                type="button"
                className="min-h-11 w-full break-words px-3 py-2 text-left text-sm"
                onClick={() => {
                  setQuery(school.name);
                  onChange(school.name);
                }}
              >
                {school.name} · {school.locality}
              </button>
            </li>
          ))}
        </ul>
      )}
      <span className="relative z-0 mt-2 block text-xs text-muted">{HELP}</span>
    </label>
  );
}
