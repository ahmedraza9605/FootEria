export const PKR_PER_GBP = 359;

const GBP_FORMATTER = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function convertPkrToGbp(amountPkr: number): number {
  if (!Number.isFinite(amountPkr)) {
    throw new Error("Cannot convert a non-finite PKR amount.");
  }

  return amountPkr / PKR_PER_GBP;
}

export function formatGbp(amountGbp: number): string {
  if (!Number.isFinite(amountGbp)) {
    throw new Error("Cannot format a non-finite GBP amount.");
  }

  return GBP_FORMATTER.format(amountGbp);
}

export function formatGbpFromPkr(amountPkr: number): string {
  return formatGbp(convertPkrToGbp(amountPkr));
}

export function formatPkr(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new Error("Cannot format a non-finite PKR amount.");
  }

  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    currencyDisplay: "code",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
