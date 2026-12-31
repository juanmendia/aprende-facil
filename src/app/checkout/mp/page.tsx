import { redirect } from "next/navigation";

export default async function LegacyCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ orden?: string }>;
}) {
  const params = await searchParams;
  const order = params.orden ? `?orden=${encodeURIComponent(params.orden)}` : "";
  redirect(`/checkout/orden${order}`);
}
