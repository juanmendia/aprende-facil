export const UNIT_PRICE = 5000;
export const VALIDITY_DAYS = 15;
export const TUTOR_SECONDARY = 12000;
export const TUTOR_MATH = 19000;

export type QuoteLine = {
  topicId: string;
  alreadyOwned: boolean;
};

export type Quote = {
  subject: string;
  canonicalYear: number;
  selectedCount: number;
  billableCount: number;
  ownedCount: number;
  subjectTopicCount: number;
  listPrice: number;
  price: number;
  discountPct: number;
  savings: number;
  comboName: string;
  nextStep: { missing: number; name: string; price: number } | null;
  validityDays: number;
  tutorHours: number;
  tutorSecondary: number;
  tutorMath: number;
  tutorSavingsSecondary: number;
  tutorSavingsMath: number;
  seal: string;
};

const STEPS: { n: number; price: number; name: string; discount: number }[] = [
  { n: 1, price: 5000, name: "1 tema", discount: 0 },
  { n: 2, price: 9000, name: "2 temas", discount: 0.1 },
  { n: 3, price: 12500, name: "3 temas", discount: 0.167 },
  { n: 4, price: 15000, name: "Combo Prueba 4×3", discount: 0.25 },
  { n: 6, price: 21000, name: "Combo Trimestre", discount: 0.3 },
  { n: 8, price: 26000, name: "Combo Cuatrimestre", discount: 0.35 },
];

function materiaCompletaPrice(subjectTopicCount: number) {
  return Math.min(35000, Math.round(subjectTopicCount * UNIT_PRICE * 0.5));
}

function priceForCount(count: number, subjectTopicCount: number): { price: number; comboName: string; discountPct: number } {
  if (count <= 0) return { price: 0, comboName: "Sin temas", discountPct: 0 };
  if (count >= subjectTopicCount) {
    const price = materiaCompletaPrice(subjectTopicCount);
    const list = subjectTopicCount * UNIT_PRICE;
    return {
      price,
      comboName: "Materia completa",
      discountPct: list ? Math.round((1 - price / list) * 1000) / 10 : 0,
    };
  }

  const exact = STEPS.find((s) => s.n === count);
  if (exact) {
    const list = count * UNIT_PRICE;
    return {
      price: exact.price,
      comboName: exact.name,
      discountPct: Math.round((1 - exact.price / list) * 1000) / 10,
    };
  }

  const reached = [...STEPS].reverse().find((s) => s.n < count) ?? STEPS[0];
  const next = STEPS.find((s) => s.n > count);
  const list = count * UNIT_PRICE;
  let price = Math.round(list * (1 - reached.discount));
  const cap = next ? next.price : materiaCompletaPrice(subjectTopicCount);
  if (price > cap) price = cap;
  // Never charge less than the reached combo when buying more topics than that combo,
  // unless the next combo cap is lower (materia completa edge).
  if (price < reached.price && !(next && next.price < reached.price)) price = reached.price;
  return {
    price,
    comboName: `${reached.name} · ${count} temas`,
    discountPct: Math.round((1 - price / list) * 1000) / 10,
  };
}

function nextIncentive(count: number, subjectTopicCount: number) {
  if (count <= 0 || count >= subjectTopicCount) return null;
  const next = STEPS.find((s) => s.n > count && s.n < subjectTopicCount);
  if (next) {
    return { missing: next.n - count, name: next.name, price: next.price };
  }
  return {
    missing: subjectTopicCount - count,
    name: "Materia completa",
    price: materiaCompletaPrice(subjectTopicCount),
  };
}

export function quoteCart(input: {
  subject: string;
  canonicalYear: number;
  topicIds: string[];
  ownedTopicIds: string[];
  subjectTopicCount: number;
}): Quote {
  const unique = [...new Set(input.topicIds)];
  const owned = new Set(input.ownedTopicIds);
  const billable = unique.filter((id) => !owned.has(id));
  const ownedSelected = unique.filter((id) => owned.has(id)).length;
  const totalAfter = owned.size + billable.length;
  const after = priceForCount(Math.min(totalAfter, input.subjectTopicCount), input.subjectTopicCount);
  const already = priceForCount(Math.min(owned.size, input.subjectTopicCount), input.subjectTopicCount);
  const incremental = Math.max(0, after.price - (owned.size > 0 ? already.price : 0));
  const billableQuote = priceForCount(billable.length, input.subjectTopicCount);
  // If the parent already owns topics, charge the difference to reach the new combo.
  // If they own none, use the scale on the billable count.
  const price = owned.size > 0 ? incremental : billableQuote.price;
  const comboName =
    owned.size > 0
      ? `${billable.length} tema${billable.length === 1 ? "" : "s"} nuevo${billable.length === 1 ? "" : "s"} · total ${after.comboName}`
      : billableQuote.comboName;
  const listPrice = billable.length * UNIT_PRICE;
  const discountPct = listPrice ? Math.round((1 - price / listPrice) * 1000) / 10 : 0;
  const hours = Math.max(1, billable.length * 2);
  const tutorSecondary = hours * TUTOR_SECONDARY;
  const tutorMath = hours * TUTOR_MATH;
  const incentiveBase = owned.size > 0 ? totalAfter : billable.length;

  return {
    subject: input.subject,
    canonicalYear: input.canonicalYear,
    selectedCount: unique.length,
    billableCount: billable.length,
    ownedCount: ownedSelected,
    subjectTopicCount: input.subjectTopicCount,
    listPrice,
    price,
    discountPct: Math.max(0, discountPct),
    savings: Math.max(0, listPrice - price),
    comboName,
    nextStep: nextIncentive(incentiveBase, input.subjectTopicCount),
    validityDays: VALIDITY_DAYS,
    tutorHours: hours,
    tutorSecondary,
    tutorMath,
    tutorSavingsSecondary: Math.max(0, tutorSecondary - price),
    tutorSavingsMath: Math.max(0, tutorMath - price),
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
