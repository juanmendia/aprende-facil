import { VALIDITY_DAYS as ACCESS_DAYS } from "@/lib/access-validity";

export const UNIT_PRICE = 5000;
export const VALIDITY_DAYS = ACCESS_DAYS;

export type Quote = {
  subject: string;
  canonicalYear: number;
  selectedCount: number;
  billableCount: number;
  ownedCount: number;
  subjectTopicCount: number;
  listPrice: number;
  price: number;
  validityDays: number;
  seal: string;
};

export function quoteCart(input: {
  subject: string;
  canonicalYear: number;
  topicIds: string[];
  ownedTopicIds: string[];
  subjectTopicCount: number;
}): Quote {
  const unique = [...new Set(input.topicIds)];
  const owned = new Set(input.ownedTopicIds);
  const price = unique.length * UNIT_PRICE;
  return {
    subject: input.subject,
    canonicalYear: input.canonicalYear,
    selectedCount: unique.length,
    billableCount: unique.length,
    ownedCount: unique.filter((id) => owned.has(id)).length,
    subjectTopicCount: input.subjectTopicCount,
    listPrice: price,
    price,
    validityDays: VALIDITY_DAYS,
    seal: "Pago único · Sin suscripción ni débitos automáticos",
  };
}

export function formatArs(n: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
}
