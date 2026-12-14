import type { Locale } from "./content/pages.ts";
import { receipt } from "./amounts.ts";

// One fixed teaching example in the story, the film and the initial calculator.
// Personal values belong only to the owner's calculator, printout and optional draft.
export const booking = { nights: 1000, rate: 17 } as const;

export function example(locale: Locale) {
  const values = receipt(booking.nights, booking.rate, locale === "fr" ? "fr" : "en-GB");
  const whole = (amount: string) => amount.replace(/[.,]00(?!\d)/, "");
  return {
    nights: whole(values.gross),
    platform: whole(values.fees),
    fee: whole(values.commission),
    balance: whole(values.balance),
    rate: values.rate,
  };
}
