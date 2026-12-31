export function deviceLabelFromUserAgent(userAgent: string, role: "padre" | "alumno" | "dueno") {
  const ua = userAgent || "";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Chrome\//.test(ua) || /CriOS\//.test(ua)
      ? "Chrome"
      : /Firefox\//.test(ua) || /FxiOS\//.test(ua)
        ? "Firefox"
        : /Safari\//.test(ua)
          ? "Safari"
          : "Navegador";
  const system = /Android/i.test(ua)
    ? "Android"
    : /iPhone|iPad|iPod/i.test(ua)
      ? "iOS"
      : /Windows/i.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/i.test(ua)
          ? "macOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "sistema no identificado";
  const who = role === "alumno" ? "Alumno" : role === "dueno" ? "Dueño" : "Adulto";
  return `${who} · ${browser} en ${system}`;
}

export function displayDeviceName(label: string, role: string, createdAt: string) {
  const generic = !label || label.startsWith("Mozilla") || /^Equipo del /.test(label) || label.startsWith("Dispositivo") || label.startsWith("Celular");
  const base = generic ? (role === "alumno" ? "Alumno · equipo vinculado" : "Adulto · equipo de la cuenta") : label;
  const date = new Date(createdAt).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" });
  return `${base} · alta ${date}`;
}
