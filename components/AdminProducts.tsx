"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImageUp, Plus, Save, Trash2 } from "lucide-react";
import {
  addProduct,
  deleteProduct,
  updateProduct,
} from "@/actions/productAdmin";
import {
  categoryLabels,
  productCategories,
  promoSectionLabels,
  promoSections,
  type ProductCategory,
  stockStatusLabels,
  stockStatuses,
  type Product,
  type PromoSection,
  type StockStatus,
} from "@/types/product";

type AdminProductsProps = {
  products: Product[];
};

type ActionState = {
  ok: boolean;
  message: string;
} | null;

const inputClass =
  "h-11 w-full rounded-md border border-beauty-line bg-white/80 px-3 text-sm text-beauty-graphite outline-none transition focus:border-beauty-primary focus:ring-4 focus:ring-beauty-primary/10";

type CategoryFilter = ProductCategory | "all";
type StockFilter = StockStatus | "all";
type PromoFilter = PromoSection | "all";

export function AdminProducts({ products }: AdminProductsProps) {
  const router = useRouter();
  const [adminPassword, setAdminPassword] = useState("");
  const [result, setResult] = useState<ActionState>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState<CategoryFilter>("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [promoFilter, setPromoFilter] = useState<PromoFilter>("all");
  const [isPending, startTransition] = useTransition();

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      !normalizedSearch ||
      [
        product.brand,
        product.name,
        product.volume,
        product.tag,
        categoryLabels[product.category],
        stockStatusLabels[product.stockStatus],
        ...product.promoSections.map((section) => promoSectionLabels[section]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);
    const matchesCategory =
      categoryFilter === "all" || product.category === categoryFilter;
    const matchesStock =
      stockFilter === "all" || product.stockStatus === stockFilter;
    const matchesPromo =
      promoFilter === "all" || product.promoSections.includes(promoFilter);

    return matchesSearch && matchesCategory && matchesStock && matchesPromo;
  });

  const runAction = (
    event: FormEvent<HTMLFormElement>,
    action: (formData: FormData) => Promise<{ ok: boolean; message: string }>,
    resetOnSuccess = false,
  ) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("adminPassword", adminPassword);

    startTransition(async () => {
      const response = await action(formData);
      setResult(response);

      if (response.ok && resetOnSuccess) {
        form.reset();
      }

      if (response.ok) {
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-beauty-line bg-beauty-surface p-4 sm:p-6">
        <label className="block text-sm font-medium text-beauty-plum">
          Пароль администратора
          <input
            className={`${inputClass} mt-2 max-w-sm`}
            type="password"
            value={adminPassword}
            onChange={(event) => setAdminPassword(event.target.value)}
            placeholder="Введите пароль администратора"
          />
        </label>
        <p className="mt-2 text-sm text-beauty-muted">
          Пароль должен быть задан на сервере в переменной ADMIN_PASSWORD.
        </p>
      </div>

      {result ? (
        <p
          className={`rounded-md px-4 py-3 text-sm ${
            result.ok
              ? "bg-beauty-success/10 text-beauty-success"
              : "bg-beauty-danger/10 text-beauty-danger"
          }`}
        >
          {result.message}
        </p>
      ) : null}

      <form
        onSubmit={(event) => runAction(event, addProduct, true)}
        className="rounded-lg border border-beauty-line bg-beauty-surface p-4 shadow-beauty sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase text-beauty-muted">Каталог</p>
            <h2 className="font-display text-3xl leading-none text-beauty-plum">
              Новый товар
            </h2>
          </div>
          <Plus className="text-beauty-primaryDeep" size={24} />
        </div>

        <ProductFields />

        <button
          type="submit"
          disabled={isPending || !adminPassword}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-beauty-plum px-5 text-sm font-medium text-white transition hover:bg-beauty-primaryDeep disabled:cursor-not-allowed disabled:bg-beauty-muted/45"
        >
          <Plus size={17} />
          Добавить товар
        </button>
      </form>

      <div className="rounded-lg border border-beauty-line bg-beauty-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase text-beauty-muted">Редактирование</p>
            <h2 className="font-display text-3xl leading-none text-beauty-plum">
              Товары в каталоге
            </h2>
          </div>
          <p className="text-sm text-beauty-muted">
            Найдено: {filteredProducts.length} из {products.length}
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <input
            className={inputClass}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Поиск по товарам"
          />
          <select
            className={inputClass}
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(event.target.value as CategoryFilter)
            }
          >
            <option value="all">Все категории</option>
            {productCategories.map((category) => (
              <option key={category} value={category}>
                {categoryLabels[category]}
              </option>
            ))}
          </select>
          <select
            className={inputClass}
            value={stockFilter}
            onChange={(event) =>
              setStockFilter(event.target.value as StockFilter)
            }
          >
            <option value="all">Любое наличие</option>
            {stockStatuses.map((status) => (
              <option key={status} value={status}>
                {stockStatusLabels[status]}
              </option>
            ))}
          </select>
          <select
            className={inputClass}
            value={promoFilter}
            onChange={(event) =>
              setPromoFilter(event.target.value as PromoFilter)
            }
          >
            <option value="all">Все разделы</option>
            {promoSections.map((section) => (
              <option key={section} value={section}>
                {promoSectionLabels[section]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredProducts.length === 0 ? (
          <div className="grid min-h-40 place-items-center rounded-lg border border-dashed border-beauty-line bg-beauty-surface px-6 text-center">
            <p className="text-sm text-beauty-muted">
              По этим фильтрам товаров нет.
            </p>
          </div>
        ) : null}

        {filteredProducts.map((product) => (
          <form
            key={product.id}
            onSubmit={(event) => runAction(event, updateProduct)}
            className="rounded-lg border border-beauty-line bg-beauty-surface p-4 sm:p-5"
          >
            <input type="hidden" name="id" value={product.id} />

            <div className="grid gap-3 sm:grid-cols-[112px_1fr]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.image}
                alt={`${product.brand} ${product.name}`}
                className="aspect-square w-28 rounded-md bg-beauty-accentSoft object-cover"
              />

              <ProductFields product={product} />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={isPending || !adminPassword}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-beauty-plum px-4 text-sm font-medium text-white transition hover:bg-beauty-primaryDeep disabled:cursor-not-allowed disabled:bg-beauty-muted/45"
              >
                <Save size={16} />
                Сохранить
              </button>
              <button
                type="button"
                disabled={isPending || !adminPassword}
                onClick={(event) => {
                  const form = event.currentTarget.form;

                  if (!form) {
                    return;
                  }

                  const formData = new FormData(form);
                  formData.set("adminPassword", adminPassword);

                  startTransition(async () => {
                    const response = await deleteProduct(formData);
                    setResult(response);

                    if (response.ok) {
                      router.refresh();
                    }
                  });
                }}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-beauty-line px-4 text-sm font-medium text-beauty-danger transition hover:bg-beauty-danger/10 disabled:cursor-not-allowed disabled:text-beauty-muted"
              >
                <Trash2 size={16} />
                Удалить
              </button>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}

function ProductFields({ product }: { product?: Product }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <input
        className={inputClass}
        name="brand"
        defaultValue={product?.brand}
        placeholder="Бренд"
        required
      />
      <input
        className={inputClass}
        name="name"
        defaultValue={product?.name}
        placeholder="Название"
        required
      />
      <select
        className={inputClass}
        name="category"
        defaultValue={product?.category || "care"}
      >
        {productCategories.map((category) => (
          <option key={category} value={category}>
            {categoryLabels[category]}
          </option>
        ))}
      </select>
      <select
        className={inputClass}
        name="stockStatus"
        defaultValue={product?.stockStatus || "in_stock"}
      >
        {stockStatuses.map((status) => (
          <option key={status} value={status}>
            {stockStatusLabels[status]}
          </option>
        ))}
      </select>
      <label className="space-y-1 text-sm font-medium text-beauty-plum">
        Цена, TMT
        <input
          className={inputClass}
          name="price"
          type="number"
          min="1"
          defaultValue={product?.price}
          placeholder="Цена, TMT"
          required
        />
      </label>
      <label className="space-y-1 text-sm font-medium text-beauty-plum">
        Старая цена
        <input
          className={inputClass}
          name="oldPrice"
          type="number"
          min="1"
          defaultValue={product?.oldPrice}
          placeholder="Для скидки"
        />
      </label>
      <input
        className={inputClass}
        name="volume"
        defaultValue={product?.volume}
        placeholder="Объем"
      />
      <input
        className={inputClass}
        name="tag"
        defaultValue={product?.tag}
        placeholder="Метка"
      />
      <div className="space-y-2 sm:col-span-2">
        <p className="text-sm font-medium text-beauty-plum">
          Разделы на витрине
        </p>
        <div className="flex flex-wrap gap-2">
          {promoSections.map((section) => (
            <label
              key={section}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-beauty-line bg-white/70 px-4 text-sm text-beauty-muted"
            >
              <input
                type="checkbox"
                name="promoSections"
                value={section}
                defaultChecked={product?.promoSections.includes(section)}
                className="accent-beauty-plum"
              />
              {promoSectionLabels[section]}
            </label>
          ))}
        </div>
      </div>
      <input
        className={`${inputClass} sm:col-span-2`}
        name="image"
        type="text"
        defaultValue={product?.image}
        placeholder="Ссылка на фото или оставьте текущее"
      />
      <label className="flex min-h-14 items-center gap-3 rounded-md border border-dashed border-beauty-line bg-white/60 px-3 text-sm text-beauty-muted sm:col-span-2">
        <ImageUp size={18} className="text-beauty-primaryDeep" />
        <span className="min-w-28 text-beauty-plum">Загрузить фото</span>
        <input
          name="imageFile"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="min-w-0 flex-1 text-sm"
        />
      </label>
    </div>
  );
}
