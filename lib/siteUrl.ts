const productionUrl = "https://elite-cosmetic-shop.vercel.app";

export function getSiteUrl() {
  if (process.env.NODE_ENV !== "production") {
    return new URL("http://localhost:3000");
  }

  const configured = process.env.NEXT_PUBLIC_SITE_URL;

  // На Vercel переменная могла остаться со значением для локальной разработки.
  if (configured && !configured.includes("localhost")) {
    return new URL(configured);
  }

  return new URL(productionUrl);
}
