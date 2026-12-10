export function taka(paisa: number) { return (paisa / 100).toFixed(2); }
export function parseTakaToPaisa(value: string | number) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new Error("Invalid amount");
  return Math.round(n * 100);
}
