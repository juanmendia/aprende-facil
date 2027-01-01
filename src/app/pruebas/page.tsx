"use client";

import { FormEvent, useEffect, useState } from "react";
import { SchoolSelect } from "@/components/SchoolSelect";
import { Shell } from "@/components/Shell";
import { getDeviceId } from "@/lib/device";

async function stripAndCompress(file: File) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const max = 1600;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  return blob ? new File([blob], "prueba.jpg", { type: "image/jpeg" }) : file;
}

export default function ExamUploadPage() {
  const [ok, setOk] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [province, setProvince] = useState("LPA");
  const [school, setSchool] = useState("");
  const [year, setYear] = useState("7");
  const [subjects, setSubjects] = useState<{ id: string; name: string; saleLabel?: string }[]>([]);

  useEffect(() => {
    if (province !== "LPA") {
      setSubjects([]);
      return;
    }
    fetch(`/api/catalog?jurisdiction=${province}&year=${year}&orientation=todas`)
      .then((response) => (response.ok ? response.json() : { subjects: [] }))
      .then((data) => setSubjects(data.subjects ?? []))
      .catch(() => setSubjects([]));
  }, [province, year]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const file = form.get("image");
    if (file instanceof File) form.set("image", await stripAndCompress(file));
    form.set("consent", "true");
    const res = await fetch("/api/pruebas", {
      method: "POST",
      headers: { "x-device-id": getDeviceId() },
      body: form,
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setMsg(data.message);
  }

  return (
    <Shell>
      <div className="mx-auto max-w-lg rounded-3xl bg-card p-5 shadow-sm">
        <h1 className="text-2xl">Subir foto de una prueba</h1>
        {!ok ? (
          <div className="mt-3 space-y-3 text-sm">
            <p>
              Antes de sacar la foto, tapá el nombre, el apellido y cualquier firma. La imagen se usa solo para
              mejorar el temario interno. No se muestra a otras familias. Ley 25.326.
            </p>
            <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
              <input type="checkbox" className="mt-0.5 h-6 w-6 shrink-0" onChange={(e) => setOk(e.target.checked)} />
              Ya tapé nombre y firma, y soy responsable de esta cuenta.
            </label>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <p className="rounded-xl bg-[#fff4df] px-3 py-2 text-sm">Recordá: la foto no puede mostrar nombre ni firma.</p>
            <label className="block text-sm">Provincia
              <select name="jurisdiction" required className="mt-1 min-h-11 w-full rounded-xl border px-3 py-3" value={province} onChange={(e) => setProvince(e.target.value)}>
                <option value="LPA">La Pampa</option>
                <option value="BA">Buenos Aires · Próximamente</option>
              </select>
            </label>
            <label className="block text-sm">Localidad (opcional)<input name="locality" className="mt-1 min-h-11 w-full rounded-xl border px-3 py-3" /></label>
            <SchoolSelect province={province} value={school} onChange={setSchool} />
            <label className="block text-sm">Año escolar
              <select name="year" className="mt-1 w-full rounded-xl border px-3 py-3" value={year} onChange={(event) => setYear(event.target.value)}>
                <option value="7">1.º año</option>
                <option value="8">2.º año</option>
                <option value="9">3.º año</option>
                <option value="10">4.º año</option>
                <option value="11">5.º año</option>
                <option value="12">6.º año</option>
              </select>
            </label>
            <label className="block text-sm">Materia
              <select name="subject" className="mt-1 w-full rounded-xl border px-3 py-3" disabled={!subjects.length}>
                {subjects.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.saleLabel ? `${item.name} · ${item.saleLabel}` : item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">Instancia<input name="instance" required placeholder="Prueba, recuperatorio o previa" className="mt-1 w-full rounded-xl border px-3 py-3" /></label>
            <input type="hidden" name="covered" value="true" />
            <label className="block text-sm">Foto de la prueba<input name="image" required type="file" accept="image/*" capture="environment" className="mt-1 w-full" /></label>
            <button className="w-full rounded-xl bg-ink py-3 text-white">Subir en menos de 20 segundos</button>
          </form>
        )}
        {msg && <p className="mt-3 text-sm text-study">{msg}</p>}
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
      </div>
    </Shell>
  );
}
