import type { ModeloItem } from "../../data/lengua/types.ts";
import { orderChoices } from "../choice-order.ts";

export function prepareModeloItem(topicId: string, prefix: string, item: ModeloItem, index: number) {
  return {
    id: `${topicId}-${prefix}${index}`,
    statement: item.statement,
    answerType: (item.choices ? "mc" : "text") as "mc" | "text",
    choices: item.choices ? orderChoices(`${topicId}-${prefix}${index}`, item.choices) : undefined,
    answer: item.answer,
    accepted: item.accepted,
    keywords: item.keywords,
    elements: item.fields
      ? undefined
      : (item.elements ?? (item.choices || item.selfCheck ? undefined : [{ rol: "respuesta", valor: [item.answer, ...(item.accepted ?? []), ...(item.valid ?? [])] }])),
    fields: item.fields,
    forbidden: item.forbidden,
    copies: item.copies,
    valid: item.valid,
    invalid: item.invalid,
    partial: item.partial,
    singleAnswer: item.singleAnswer,
    selfCheck: item.selfCheck,
  };
}

export function serializeFields(item: { fields?: { rol: string; valor: string[] }[] }) {
  if (!item.fields?.length) return null;
  return JSON.stringify(Object.fromEntries(item.fields.map((field) => [field.rol, field.valor[0]])));
}
