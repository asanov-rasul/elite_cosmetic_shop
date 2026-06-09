"use client";

import Link from "next/link";
import { Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useCartStore } from "@/lib/cartStore";

type SearchProduct = {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  volume?: string;
};

const money = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "TMT",
  maximumFractionDigits: 0,
});

export function SiteHeader() {
  const totalItems = useCartStore((state) => state.totalItems());
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const trimmedQuery = query.trim();
  const searchUrl = useMemo(
    () => `/?q=${encodeURIComponent(trimmedQuery)}`,
    [trimmedQuery],
  );

  useEffect(() => {
    if (trimmedQuery.length < 2) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal },
        );
        const data = (await response.json()) as { products?: SearchProduct[] };
        setResults(data.products || []);
      } catch (error) {
        if (!controller.signal.aborted) {
          setResults([]);
        }
      }
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [trimmedQuery]);

  return (
    <header className="sticky top-0 z-40 border-b border-beauty-line bg-beauty-background/90 backdrop-blur-xl">
      <div className="mx-auto grid min-h-16 max-w-6xl grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[1fr_minmax(320px,480px)_1fr] lg:px-8">
        <Link
          href="/"
          className="font-display text-2xl leading-none text-beauty-plum"
        >
          Elite Cosmetic
        </Link>

        <div className="relative order-3 col-span-2 lg:order-none lg:col-span-1">
          <form
            action="/"
            className="flex h-11 items-center rounded-full border border-beauty-line bg-beauty-surface px-3 shadow-beauty-soft transition focus-within:border-beauty-primary focus-within:ring-4 focus-within:ring-beauty-primary/15"
            onFocus={() => setIsSearchOpen(true)}
            onBlur={() => window.setTimeout(() => setIsSearchOpen(false), 140)}
          >
            <Search size={18} className="shrink-0 text-beauty-primaryDeep" />
            <input
              name="q"
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setIsSearchOpen(true);
              }}
              placeholder="Поиск по товарам"
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-beauty-graphite outline-none placeholder:text-beauty-muted"
              aria-label="Поиск по товарам"
              autoComplete="off"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setResults([]);
                }}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-beauty-accentSoft text-beauty-muted transition hover:text-beauty-plum"
                aria-label="Очистить поиск"
              >
                <X size={15} />
              </button>
            ) : null}
            <button
              type="submit"
              className="ml-2 h-8 rounded-full bg-beauty-primaryDeep px-3 text-xs font-medium text-white transition hover:bg-beauty-plum"
            >
              Найти
            </button>
          </form>

          {isSearchOpen && trimmedQuery.length >= 2 ? (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-lg border border-beauty-line bg-beauty-surface shadow-beauty">
              {results.length > 0 ? (
                <div className="divide-y divide-beauty-line">
                  {results.map((product) => {
                    const itemUrl = `/?q=${encodeURIComponent(
                      `${product.brand} ${product.name}`,
                    )}`;

                    return (
                      <Link
                        key={product.id}
                        href={itemUrl}
                        className="flex min-h-24 items-center gap-3 px-4 py-3 transition hover:bg-beauty-accentSoft/60"
                        onClick={() => setIsSearchOpen(false)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.image}
                          alt={`${product.brand} ${product.name}`}
                          className="h-16 w-16 shrink-0 rounded-md border border-beauty-line bg-beauty-accentSoft object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs uppercase text-beauty-muted">
                            {product.brand}
                          </p>
                          <p className="line-clamp-2 text-sm font-medium leading-5 text-beauty-plum">
                            {product.name}
                          </p>
                          {product.volume ? (
                            <p className="mt-1 truncate text-xs text-beauty-muted">
                              {product.volume}
                            </p>
                          ) : null}
                        </div>
                        <p className="shrink-0 text-sm font-semibold text-beauty-graphite">
                          {money.format(product.price)}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-5 text-center text-sm text-beauty-muted">
                  Ничего не найдено
                </div>
              )}

              {results.length > 0 ? (
                <Link
                  href={searchUrl}
                  className="block border-t border-beauty-line px-4 py-3 text-center text-sm font-medium text-beauty-primaryDeep transition hover:bg-beauty-accentSoft/60"
                  onClick={() => setIsSearchOpen(false)}
                >
                  Показать все результаты
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        <nav className="flex items-center justify-end gap-2">
          <Link
            href="/cart"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-beauty-line bg-beauty-surface px-4 text-sm font-medium text-beauty-plum shadow-beauty-soft transition duration-300 hover:border-beauty-primary hover:bg-beauty-accentSoft"
            aria-label={`Перейти в корзину, товаров: ${totalItems}`}
          >
            <span className="relative grid h-6 w-6 place-items-center">
              <ShoppingBag size={19} />
              {totalItems > 0 ? (
                <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-beauty-primaryDeep px-1 text-[11px] leading-none text-white">
                  {totalItems}
                </span>
              ) : null}
            </span>
            <span className="hidden sm:inline">Корзина</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
