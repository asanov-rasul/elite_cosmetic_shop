"use client";

import { Check, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "@/lib/cartStore";
import {
  promoSectionLabels,
  stockStatusLabels,
  type Product,
} from "@/types/product";

type ProductCardProps = {
  product: Product;
};

const money = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "TMT",
  maximumFractionDigits: 0,
});

const stockStyles = {
  in_stock: "bg-beauty-success/10 text-beauty-success",
  low_stock: "bg-beauty-accentSoft text-beauty-plum",
  out_of_stock: "bg-beauty-danger/10 text-beauty-danger",
};

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [justAdded, setJustAdded] = useState(false);
  const isAvailable = product.stockStatus !== "out_of_stock";
  const discountPercent =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : null;

  const handleAdd = () => {
    if (!isAvailable) {
      return;
    }

    addItem(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-beauty-line bg-beauty-surface shadow-none transition-all duration-500 ease-beauty hover:-translate-y-1 hover:border-beauty-primary/60 hover:shadow-beauty-soft">
      <div className="relative aspect-[4/5] overflow-hidden bg-beauty-accentSoft">
        <div className="absolute left-2 top-2 z-10 flex flex-wrap gap-1.5 sm:left-3 sm:top-3 sm:gap-2">
          {discountPercent ? (
            <span className="rounded-full bg-beauty-danger px-2 py-1 text-[10px] uppercase text-white sm:px-3 sm:text-[11px]">
              -{discountPercent}%
            </span>
          ) : null}
          {product.tag ? (
            <span className="rounded-full border border-beauty-line bg-beauty-surface/90 px-2 py-1 text-[10px] uppercase text-beauty-plum sm:px-3 sm:text-[11px]">
              {product.tag}
            </span>
          ) : null}
          {product.promoSections.map((section) => (
            <span
              key={section}
              className="rounded-full bg-beauty-plum px-2 py-1 text-[10px] uppercase text-white sm:px-3 sm:text-[11px]"
            >
              {promoSectionLabels[section]}
            </span>
          ))}
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className="h-full w-full object-cover transition duration-700 ease-beauty group-hover:scale-[1.035]"
        />
      </div>

      <div className="flex flex-1 flex-col space-y-3 p-3 sm:space-y-4 sm:p-5">
        <div className="space-y-1.5 sm:space-y-2">
          <p className="text-xs uppercase text-beauty-muted">
            {product.brand}
          </p>
          <h3 className="font-display text-xl leading-none text-beauty-plum sm:text-2xl">
            {product.name}
          </h3>
          {product.volume ? (
            <p className="text-xs text-beauty-muted sm:text-sm">{product.volume}</p>
          ) : null}
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] sm:px-3 sm:text-xs ${stockStyles[product.stockStatus]}`}
          >
            {stockStatusLabels[product.stockStatus]}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-1 sm:gap-3 sm:pt-2">
          <div>
            {product.oldPrice ? (
              <p className="text-xs text-beauty-muted line-through sm:text-sm">
                {money.format(product.oldPrice)}
              </p>
            ) : null}
            <p className="text-sm font-medium text-beauty-graphite sm:text-base">
              {money.format(product.price)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!isAvailable}
            className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full bg-beauty-plum px-3 text-sm font-medium text-white transition duration-300 ease-beauty hover:bg-beauty-primaryDeep active:scale-95 disabled:cursor-not-allowed disabled:bg-beauty-muted/45 sm:h-11 sm:min-w-11 sm:px-4"
            aria-label={`Добавить ${product.name} в корзину`}
          >
            <span
              className={`grid place-items-center transition duration-300 ${
                justAdded ? "rotate-6 scale-110" : "scale-100"
              }`}
            >
              {justAdded ? <Check size={18} /> : <Plus size={18} />}
            </span>
            <span className="hidden sm:inline">
              {isAvailable ? (justAdded ? "В корзине" : "Добавить") : "Нет"}
            </span>
          </button>
        </div>
      </div>

      <ShoppingBag
        size={72}
        className="pointer-events-none absolute -bottom-7 -right-7 text-beauty-primary/10 transition duration-500 group-hover:-translate-y-1 group-hover:text-beauty-primary/20 sm:h-[84px] sm:w-[84px]"
      />
    </article>
  );
}
