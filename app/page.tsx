import type { Metadata } from "next";
import { ProductCatalog } from "@/components/ProductCatalog";
import { getProducts } from "@/lib/productCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Селективная и корейская косметика",
  description:
    "Каталог Elite Cosmetic: уход, макияж, SPF, очищение и тональные средства с оплатой при получении.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Elite Cosmetic - косметика с оплатой при получении",
    description:
      "Выбирайте селективную и корейскую косметику онлайн, оплачивайте при получении.",
    url: "/",
  },
};

type HomeProps = {
  searchParams?: Promise<{
    q?: string;
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const products = await getProducts();
  const params = await searchParams;
  const searchQuery = params?.q || "";

  return (
    <main>
      <section className="px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 max-w-2xl">
            <p className="mb-3 text-xs uppercase text-beauty-muted">
              Selective Korean Beauty
            </p>
            <h1 className="font-display text-5xl leading-[0.92] text-beauty-plum sm:text-6xl">
              Elite Cosmetic
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-beauty-muted">
              Селективная и корейская косметика с быстрым заказом без онлайн
              оплаты. Выбираете средства, оставляете контакты, оплачиваете при
              получении.
            </p>
          </div>

          <ProductCatalog products={products} initialSearchQuery={searchQuery} />
        </div>
      </section>
    </main>
  );
}
