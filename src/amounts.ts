// Cents and basis points keep the receipt, printed sheet and letter in agreement.
export function receipt(gross: number, rate: number, locale: string) {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
  const cents = Math.round(gross * 100);
  const fees = Math.round(cents * Math.round(rate * 100) / 10000);
  const commission = Math.round(cents * 20 / 100);
  const amount = (n: number) => money.format(n / 100);
  return {
    gross: amount(cents), rate: rate.toLocaleString(locale) + (locale === "fr" ? " %" : "%"),
    balanceCents: cents - fees - commission,
    fees: amount(fees), commission: amount(commission), balance: amount(cents - fees - commission),
  };
}
