import { numericValue } from "../lib/grading-numeric";

export function close(a: number, b: number) {
  return Math.abs(a - b) < 1e-6;
}

export function num(answer: string) {
  return numericValue(answer.replace(/[−–—]/g, "-"));
}

export function isNum(expected: number) {
  return (answer: string) => {
    const value = num(answer);
    return value != null && close(value, expected);
  };
}

export function positiveNum(expected: number) {
  return (answer: string) => {
    const value = num(answer);
    return value != null && value > 0 && close(value, expected);
  };
}
