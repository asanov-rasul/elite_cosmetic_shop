"use client";

import { FormEvent, useMemo, useState, useTransition } from "react";
import {
  Bike,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
} from "lucide-react";
import { sendOrder, type SendOrderResult } from "@/actions/sendOrder";
import { useCartStore } from "@/lib/cartStore";

const money = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "TMT",
  maximumFractionDigits: 0,
});

const cities = ["Ашхабад", "Мары", "Туркменабад", "Дашогуз", "Балканабад"];

const deliveryOptions = [
  {
    value: "courier",
    title: "Курьер",
    description: "По городу, оплата курьеру · +20 TMT",
    icon: Bike,
  },
  {
    value: "pickup",
    title: "Самовывоз",
    description: "Забрать из магазина",
    icon: Store,
  },
] as const;

const inputClass =
  "h-12 w-full rounded-md border border-beauty-line bg-white/70 px-4 text-sm text-beauty-graphite outline-none transition focus:border-beauty-primary focus:ring-4 focus:ring-beauty-primary/10";

function formatPhone(value: string) {
  const hasPlus = value.trim().startsWith("+");
  const digits = value.replace(/\D/g, "").slice(0, 14);
  const prefix = hasPlus ? "+" : "";

  if (digits.length <= 3) {
    return `${prefix}${digits}`;
  }

  if (digits.length <= 5) {
    return `${prefix}${digits.slice(0, 3)} ${digits.slice(3)}`;
  }

  if (digits.length <= 8) {
    return `${prefix}${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5)}`;
  }

  return `${prefix}${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
}

export function CheckoutForm() {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const [result, setResult] = useState<SendOrderResult | null>(null);
  const [phone, setPhone] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("courier");
  const [isPending, startTransition] = useTransition();

  const COURIER_FEE = 20;

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const totalQuantity = useMemo(
    () => items.reduce((s, i) => s + i.quantity, 0),
    [items],
  );

  const total = useMemo(
    () => subtotal + (deliveryMethod === "courier" ? COURIER_FEE : 0),
    [subtotal, deliveryMethod],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResult(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("items", JSON.stringify(items));

    startTransition(async () => {
      const response = await sendOrder(formData);
      setResult(response);

      if (response.ok) {
        clearCart();
        setPhone("");
        setDeliveryMethod("courier");
        form.reset();
      }
    });
  };

  return (
    <section className="w-full bg-beauty-background px-4 py-6 text-beauty-graphite sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_420px]">
        <div className="rounded-lg border border-beauty-line bg-beauty-surface p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase text-beauty-muted">Корзина</p>
              <h2 className="font-display text-3xl leading-none text-beauty-plum">
                Ваш заказ
              </h2>
            </div>
            <ShoppingBag className="text-beauty-primaryDeep" size={24} />
          </div>

          {items.length === 0 ? (
            <div className="grid min-h-52 place-items-center rounded-md border border-dashed border-beauty-line bg-beauty-accentSoft/35 px-6 text-center">
              <p className="max-w-xs text-sm leading-6 text-beauty-muted">
                Корзина пуста. Добавьте любимые средства, и они появятся здесь.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[auto_1fr_auto] gap-3 border-b border-beauty-line pb-4 last:border-0 last:pb-0"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={`${item.brand} ${item.name}`}
                    className="h-14 w-14 shrink-0 rounded-md border border-beauty-line bg-beauty-accentSoft object-cover sm:h-16 sm:w-16"
                  />

                  <div className="min-w-0">
                    <p className="truncate text-xs uppercase text-beauty-muted">
                      {item.brand}
                    </p>
                    <h3 className="mt-1 text-sm font-medium text-beauty-plum">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm text-beauty-muted">
                      {money.format(item.price)}
                      {item.volume ? ` / ${item.volume}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex h-10 items-center rounded-full border border-beauty-line bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        className="grid h-10 w-9 place-items-center text-beauty-muted transition hover:text-beauty-plum"
                        aria-label="Уменьшить количество"
                      >
                        <Minus size={15} />
                      </button>
                      <span className="w-7 text-center text-sm">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="grid h-10 w-9 place-items-center text-beauty-muted transition hover:text-beauty-plum"
                        aria-label="Увеличить количество"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="grid h-10 w-10 place-items-center rounded-full text-beauty-muted transition hover:bg-beauty-accentSoft hover:text-beauty-danger"
                      aria-label="Удалить товар"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-beauty-line bg-beauty-surface p-4 shadow-beauty sm:p-6"
        >
          <div className="mb-5">
            <p className="text-xs uppercase text-beauty-muted">Оформление</p>
            <h2 className="font-display text-3xl leading-none text-beauty-plum">
              Оплата при получении
            </h2>
          </div>

          <input type="hidden" name="items" value={JSON.stringify(items)} />

          <div className="space-y-3">
            <input
              className={inputClass}
              name="fullName"
              placeholder="ФИО"
              autoComplete="name"
              required
            />
            <input
              className={inputClass}
              name="phone"
              value={phone}
              onChange={(event) => setPhone(formatPhone(event.target.value))}
              placeholder="+993 65 123456"
              autoComplete="tel"
              inputMode="tel"
              required
            />
            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-beauty-muted"
              />
              <input
                className={`${inputClass} pl-11`}
                name="city"
                list="checkout-cities"
                placeholder="Город"
                autoComplete="address-level2"
                required
              />
              <datalist id="checkout-cities">
                {cities.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </div>
            <input
              className={inputClass}
              name="address"
              placeholder="Адрес для курьера или почты"
              autoComplete="street-address"
            />

            <div className="grid gap-2">
              {deliveryOptions.map((option) => {
                const Icon = option.icon;
                const active = deliveryMethod === option.value;

                return (
                  <label
                    key={option.value}
                    className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-md border px-4 text-left transition ${
                      active
                        ? "border-beauty-plum bg-beauty-plum text-white"
                        : "border-beauty-line bg-white/70 text-beauty-graphite hover:border-beauty-primary"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value={option.value}
                      checked={active}
                      onChange={() => setDeliveryMethod(option.value)}
                      className="sr-only"
                    />
                    <Icon size={20} className="shrink-0" />
                    <span>
                      <span className="block text-sm font-medium">
                        {option.title}
                      </span>
                      <span
                        className={`block text-xs ${
                          active ? "text-white/75" : "text-beauty-muted"
                        }`}
                      >
                        {option.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            <textarea
              className={`${inputClass} min-h-24 resize-none py-3`}
              name="comment"
              placeholder="Комментарий"
            />
          </div>

          <div className="mt-5 space-y-3 border-t border-beauty-line pt-5">
            <div className="flex items-center justify-between text-sm text-beauty-muted">
              <span>Товары</span>
              <span>{totalQuantity} шт.</span>
            </div>
            {deliveryMethod === "courier" && (
              <div className="flex items-center justify-between text-sm text-beauty-muted">
                <span>Доставка курьером</span>
                <span className="text-beauty-primary">+{COURIER_FEE} TMT</span>
              </div>
            )}
            <div className="flex items-center justify-between text-lg font-medium text-beauty-plum">
              <span>Итого</span>
              <span>{money.format(total)}</span>
            </div>
          </div>

          {result ? (
            <p
              className={`mt-4 rounded-md px-4 py-3 text-sm ${
                result.ok
                  ? "bg-beauty-success/10 text-beauty-success"
                  : "bg-beauty-danger/10 text-beauty-danger"
              }`}
            >
              {result.message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isPending || items.length === 0}
            className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-beauty-plum px-6 text-sm font-medium text-white transition duration-300 ease-beauty hover:bg-beauty-primaryDeep disabled:cursor-not-allowed disabled:bg-beauty-muted/45"
          >
            {isPending ? "Отправляем заказ..." : "Подтвердить заказ"}
          </button>
        </form>
      </div>
    </section>
  );
}
