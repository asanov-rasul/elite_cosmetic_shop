import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCatalog } from "@/components/ProductCatalog";
import { getProducts } from "@/lib/productCatalog";
import {
  categoryLabels,
  productCategories,
  type ProductCategory,
} from "@/types/product";

// Страница собирается заранее. Обновляем её, чтобы запасной каталог
// не остался в кэше после восстановления базы.
export const revalidate = 300;

type CategoryPageProps = {
  params: Promise<{
    category: string;
  }>;
};

function isCategory(value: string): value is ProductCategory {
  return productCategories.includes(value as ProductCategory);
}

export function generateStaticParams() {
  return productCategories.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;

  if (!isCategory(category)) {
    return {};
  }

  const label = categoryLabels[category];
  const description = `${label} в Elite Cosmetic: селективная и корейская косметика с оплатой при получении.`;

  return {
    title: label,
    description,
    alternates: {
      canonical: `/category/${category}`,
    },
    openGraph: {
      title: `${label} | Elite Cosmetic`,
      description,
      url: `/category/${category}`,
      type: "website",
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;

  if (!isCategory(category)) {
    notFound();
  }

  const products = await getProducts();
  const label = categoryLabels[category];

  return (
    <main>
      <section className="px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 max-w-2xl">
            <p className="mb-3 text-xs uppercase text-beauty-muted">
              Category
            </p>
            <h1 className="font-display text-5xl leading-[0.92] text-beauty-plum sm:text-6xl">
              {label}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-beauty-muted">
              Подборка Elite Cosmetic в категории "{label}" с оплатой при
              получении.
            </p>
          </div>

          <ProductCatalog products={products} initialCategory={category} />
        </div>
      </section>
    </main>
  );
}
