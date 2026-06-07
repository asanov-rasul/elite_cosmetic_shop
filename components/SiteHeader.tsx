"use client";

import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/cartStore";

export function SiteHeader() {
  const totalItems = useCartStore((state) => state.totalItems());

  return (
    <header className="sticky top-0 z-40 border-b border-beauty-line bg-beauty-background/90 backdrop-blur-xl">
      <div className="mx-auto grid min-h-16 max-w-6xl grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[1fr_minmax(320px,480px)_1fr] lg:px-8">
        <Link
          href="/"
          className="font-display text-2xl leading-none text-beauty-plum"
        >
          Elite Cosmetic
        </Link>

        <form
          action="/"
          className="order-3 col-span-2 flex h-11 items-center rounded-full border border-beauty-line bg-beauty-surface px-3 shadow-beauty-soft transition focus-within:border-beauty-primary focus-within:ring-4 focus-within:ring-beauty-primary/15 lg:order-none lg:col-span-1"
        >
          <Search size={18} className="shrink-0 text-beauty-primaryDeep" />
          <input
            name="q"
            type="search"
            placeholder="Поиск по товарам"
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-beauty-graphite outline-none placeholder:text-beauty-muted"
            aria-label="Поиск по товарам"
          />
          <button
            type="submit"
            className="h-8 rounded-full bg-beauty-primaryDeep px-3 text-xs font-medium text-white transition hover:bg-beauty-plum"
          >
            Найти
          </button>
        </form>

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
