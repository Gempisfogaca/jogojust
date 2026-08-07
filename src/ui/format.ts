const fmt = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
});

/** Formata um valor em euros, em pt-PT. Nunca chamado com números inventados. */
export function euros(v: number): string {
  return fmt.format(v);
}
