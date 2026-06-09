import { NextResponse } from "next/server";
import { getProducts } from "@/lib/productCatalog";
import { categoryLabels, type Product } from "@/types/product";

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function searchableText(product: Product) {
  return normalize(
    [
      product.brand,
      product.name,
      product.volume,
      product.tag,
      categoryLabels[product.category],
    ]
      .filter(Boolean)
      .join(" "),
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = normalize(searchParams.get("q") || "");

  if (query.length < 2) {
    return NextResponse.json({ products: [] });
  }

  const products = await getProducts();
  const results = products
    .map((product) => {
      const haystack = searchableText(product);
      const title = normalize(`${product.brand} ${product.name}`);
      const startsWithQuery = title.startsWith(query);
      const includesQuery = haystack.includes(query);

      if (!startsWithQuery && !includesQuery) {
        return null;
      }

      return {
        product,
        score: startsWithQuery ? 0 : haystack.indexOf(query) + 1,
      };
    })
    .filter((item): item is { product: Product; score: number } => Boolean(item))
    .sort(
      (a, b) =>
        a.score - b.score || a.product.name.localeCompare(b.product.name, "ru"),
    )
    .slice(0, 6)
    .map(({ product }) => ({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      image: product.image,
      volume: product.volume,
    }));

  return NextResponse.json({ products: results });
}
