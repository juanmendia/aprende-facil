import Link from "next/link";
import { Shell } from "@/components/Shell";

export default function NotFound() {
  return (
    <Shell>
      <h1 className="text-3xl">No encontramos esa página</h1>
      <p className="mt-3 text-muted">El enlace no existe o ya no está disponible.</p>
      <Link prefetch={false} href="/" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-white">
        Volver al inicio
      </Link>
    </Shell>
  );
}
