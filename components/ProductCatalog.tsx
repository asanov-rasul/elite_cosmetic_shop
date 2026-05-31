"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Menu, RefreshCcw, Sparkles, X } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import {
  categoryLabels,
  productCategories,
  promoSectionLabels,
  promoSections,
  type Product,
  type ProductCategory,
  type PromoSection,
} from "@/types/product";

type ProductCatalogProps = {
  products: Product[];
  initialCategory?: ProductCategory | "all";
  initialSearchQuery?: string;
};

type ActiveCategory = ProductCategory | "all";
type ActivePromo = PromoSection | "all";

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function ProductCatalog({
  products,
  initialCategory = "all",
  initialSearchQuery = "",
}: ProductCatalogProps) {
  const [activeCategory, setActiveCategory] =
    useState<ActiveCategory>(initialCategory);
  const [activePromo, setActivePromo] = useState<ActivePromo>("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const searchQuery = normalize(initialSearchQuery);
  const minPriceValue = minPrice ? Number(minPrice) : null;
  const maxPriceValue = maxPrice ? Number(maxPrice) : null;
  const activeCategoryLabel =
    activeCategory === "all" ? "Все категории" : categoryLabels[activeCategory];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "all" || product.category === activeCategory;
      const matchesPromo =
        activePromo === "all" || product.promoSections.includes(activePromo);
      const matchesMinPrice =
        minPriceValue === null ||
        Number.isNaN(minPriceValue) ||
        product.price >= minPriceValue;
      const matchesMaxPrice =
        maxPriceValue === null ||
        Number.isNaN(maxPriceValue) ||
        product.price <= maxPriceValue;

      if (!matchesCategory || !matchesPromo || !matchesMinPrice || !matchesMaxPrice) {
        return false;
      }

      if (!searchQuery) {
        return true;
      }

      const searchableText = normalize(
        [
          product.brand,
          product.name,
          product.volume,
          product.tag,
          categoryLabels[product.category],
          ...product.promoSections.map((section) => promoSectionLabels[section]),
        ]
          .filter(Boolean)
          .join(" "),
      );

      return searchableText.includes(searchQuery);
    });
  }, [
    activeCategory,
    activePromo,
    maxPriceValue,
    minPriceValue,
    products,
    searchQuery,
  ]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-beauty-plum">
          <Sparkles size={18} />
          <span>Каталог</span>
        </div>

        {searchQuery ? (
          <p className="text-sm text-beauty-muted">
            Поиск: <span className="text-beauty-plum">{initialSearchQuery}</span>
          </p>
        ) : null}
      </div>

      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setIsMenuOpen((value) => !value)}
          className="flex h-10 w-full items-center justify-between rounded-full border border-beauty-line bg-beauty-surface px-4 text-sm font-medium text-beauty-plum shadow-beauty-soft"
          aria-expanded={isMenuOpen}
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <Menu size={17} className="shrink-0" />
            <span className="truncate">{activeCategoryLabel}</span>
          </span>
          {isMenuOpen ? <X size={17} /> : null}
        </button>

        {isMenuOpen ? (
          <div className="mt-3 space-y-3 rounded-lg border border-beauty-line bg-beauty-surface p-3 shadow-beauty-soft">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={() => {
                  setActiveCategory("all");
                  setIsMenuOpen(false);
                }}
                className={`inline-flex h-10 items-center justify-center rounded-full border px-3 text-sm transition ${
                  activeCategory === "all"
                    ? "border-beauty-plum bg-beauty-plum text-white"
                    : "border-beauty-line bg-white text-beauty-muted"
                }`}
              >
                Все
              </Link>

              {productCategories.map((category) => (
                <Link
                  key={category}
                  href={`/category/${category}`}
                  onClick={() => {
                    setActiveCategory(category);
                    setIsMenuOpen(false);
                  }}
                  className={`inline-flex h-10 items-center justify-center rounded-full border px-3 text-center text-sm transition ${
                    activeCategory === category
                      ? "border-beauty-plum bg-beauty-plum text-white"
                      : "border-beauty-line bg-white text-beauty-muted"
                  }`}
                >
                  {categoryLabels[category]}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-beauty-line pt-3">
              {promoSections.map((section) => (
                <button
                  key={section}
                  type="button"
                  onClick={() =>
                    setActivePromo(activePromo === section ? "all" : section)
                  }
                  className={`h-9 rounded-full border px-3 text-sm transition ${
                    activePromo === section
                      ? "border-beauty-primaryDeep bg-beauty-primaryDeep text-white"
                      : "border-beauty-line bg-white text-beauty-muted"
                  }`}
                >
                  {promoSectionLabels[section]}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="hidden gap-3 md:grid lg:grid-cols-[1fr_auto]">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Link
            href="/"
            onClick={() => setActiveCategory("all")}
            className={`inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm transition ${
              activeCategory === "all"
                ? "border-beauty-plum bg-beauty-plum text-white"
                : "border-beauty-line bg-beauty-surface text-beauty-muted hover:border-beauty-primary hover:text-beauty-plum"
            }`}
          >
            Все
          </Link>

          {productCategories.map((category) => (
            <Link
              key={category}
              href={`/category/${category}`}
              onClick={() => setActiveCategory(category)}
              className={`inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm transition ${
                activeCategory === category
                  ? "border-beauty-plum bg-beauty-plum text-white"
                  : "border-beauty-line bg-beauty-surface text-beauty-muted hover:border-beauty-primary hover:text-beauty-plum"
              }`}
            >
              {categoryLabels[category]}
            </Link>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {promoSections.map((section) => (
            <button
              key={section}
              type="button"
              onClick={() =>
                setActivePromo(activePromo === section ? "all" : section)
              }
              className={`h-10 shrink-0 rounded-full border px-4 text-sm transition ${
                activePromo === section
                  ? "border-beauty-primaryDeep bg-beauty-primaryDeep text-white"
                  : "border-beauty-line bg-beauty-surface text-beauty-muted hover:border-beauty-primary hover:text-beauty-plum"
              }`}
            >
              {promoSectionLabels[section]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1.5 rounded-lg border border-beauty-line bg-beauty-surface p-2 sm:gap-2">
        <p className="shrink-0 px-0.5 text-sm font-medium text-beauty-plum">
          Цена
        </p>
        <label className="flex min-w-0 flex-1 items-center gap-1.5 text-xs uppercase text-beauty-muted sm:flex-none sm:gap-2">
          <span>От</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="0"
            className="h-9 min-w-0 flex-1 rounded-md border border-beauty-line bg-white px-2 text-sm text-beauty-graphite outline-none transition focus:border-beauty-primary focus:ring-4 focus:ring-beauty-primary/10 sm:w-24 sm:flex-none sm:px-3"
          />
        </label>
        <label className="flex min-w-0 flex-1 items-center gap-1.5 text-xs uppercase text-beauty-muted sm:flex-none sm:gap-2">
          <span>До</span>
          <input
            type="number"
            min="0"
            inputMode="numeric"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="500"
            className="h-9 min-w-0 flex-1 rounded-md border border-beauty-line bg-white px-2 text-sm text-beauty-graphite outline-none transition focus:border-beauty-primary focus:ring-4 focus:ring-beauty-primary/10 sm:w-24 sm:flex-none sm:px-3"
          />
        </label>
        <button
          type="button"
          onClick={() => {
            setMinPrice("");
            setMaxPrice("");
          }}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-beauty-line text-beauty-muted transition hover:border-beauty-primary hover:text-beauty-plum"
          aria-label="Сбросить фильтр цены"
        >
          <RefreshCcw size={15} />
        </button>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="grid min-h-48 place-items-center rounded-lg border border-dashed border-beauty-line bg-beauty-surface px-6 text-center">
          <p className="max-w-sm text-sm leading-6 text-beauty-muted">
            Ничего не найдено. Попробуйте другой запрос или выберите другую
            категорию.
          </p>
        </div>
      )}
    </section>
  );
}
