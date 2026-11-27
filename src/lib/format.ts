export function money(amount: number, lang: "en" | "ar" = "en") {
  return new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-EG", {
    style: "currency", currency: "EGP", maximumFractionDigits: 0,
  }).format(amount);
}
