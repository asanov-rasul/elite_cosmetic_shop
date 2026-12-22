import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminProducts } from "@/components/AdminProducts";
import { getCatalog } from "@/lib/productCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Админка",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const { products, isFallback } = await getCatalog();

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-beauty-background">
      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-beauty-muted transition hover:text-beauty-plum"
          >
            <ArrowLeft size={17} />
            Вернуться в каталог
          </Link>

          <div className="mb-8 max-w-2xl">
            <p className="mb-3 text-xs uppercase text-beauty-muted">Admin</p>
            <h1 className="font-display text-5xl leading-[0.95] text-beauty-plum sm:text-6xl">
              Управление каталогом
            </h1>
            <p className="mt-5 text-base leading-7 text-beauty-muted">
              Добавляйте товары, меняйте категории, обновляйте цены, статусы
              наличия, витринные разделы и фотографии.
            </p>
          </div>

          {isFallback ? (
            <p
              role="alert"
              className="mb-6 rounded-md bg-beauty-danger/10 px-4 py-3 text-sm text-beauty-danger"
            >
              База данных недоступна. Показан запасной каталог, изменения
              сейчас не сохранятся.
            </p>
          ) : null}

          <AdminProducts products={products} />
        </div>
      </section>
    </main>
  );
}
