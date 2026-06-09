"use server";

import { z } from "zod";

const cartItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  brand: z.string().min(1),
  price: z.coerce.number().positive(),
  quantity: z.coerce.number().int().positive().max(99),
  volume: z.string().optional(),
});

const orderSchema = z.object({
  fullName: z.string().trim().min(2, "Укажите ФИО"),
  phone: z
    .string()
    .trim()
    .min(7, "Укажите телефон")
    .regex(/^[+\d\s().-]+$/, "Телефон содержит недопустимые символы"),
  city: z.string().trim().min(2, "Укажите город"),
  address: z.string().trim().max(180).optional(),
  deliveryMethod: z.enum(["courier", "pickup"]),
  comment: z.string().trim().max(500).optional(),
  items: z.array(cartItemSchema).min(1, "Корзина пуста"),
});

export type SendOrderResult = {
  ok: boolean;
  message: string;
};

const deliveryLabels = {
  courier: "Курьер",
  pickup: "Самовывоз",
} as const;

const money = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "TMT",
  maximumFractionDigits: 0,
});

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const COURIER_FEE = 20;

export async function sendOrder(formData: FormData): Promise<SendOrderResult> {
  try {
    const rawItems = String(formData.get("items") || "[]");
    const items = JSON.parse(rawItems);

    const order = orderSchema.parse({
      fullName: formData.get("fullName"),
      phone: formData.get("phone"),
      city: formData.get("city"),
      address: formData.get("address") || undefined,
      deliveryMethod: formData.get("deliveryMethod"),
      comment: formData.get("comment") || undefined,
      items,
    });

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      throw new Error("Telegram credentials are not configured");
    }

    const isCourier = order.deliveryMethod === "courier";

    const subtotal = order.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const total = subtotal + (isCourier ? COURIER_FEE : 0);

    const productLines = order.items
      .map((item, index) => {
        const title = `${item.brand} ${item.name}${item.volume ? `, ${item.volume}` : ""}`;
        const lineTotal = money.format(item.price * item.quantity);

        return `${index + 1}. ${escapeHtml(title)}\n   ${item.quantity} x ${money.format(item.price)} = <b>${lineTotal}</b>`;
      })
      .join("\n\n");

    const messageParts = [
      "<b>🛍 Новый заказ Elite Cosmetic</b>",
      "",
      `<b>Имя:</b> ${escapeHtml(order.fullName)}`,
      `<b>Телефон:</b> ${escapeHtml(order.phone)}`,
      `<b>Город:</b> ${escapeHtml(order.city)}`,
      `<b>Адрес:</b> ${escapeHtml(order.address || "Не указан")}`,
      `<b>Доставка:</b> ${deliveryLabels[order.deliveryMethod]}`,
      `<b>Оплата:</b> при получении`,
      order.comment ? `<b>Комментарий:</b> ${escapeHtml(order.comment)}` : "",
      "",
      "<b>Товары:</b>",
      productLines,
      "",
      `<b>Сумма товаров:</b> ${money.format(subtotal)}`,
      isCourier ? `<b>Доставка курьером:</b> +${COURIER_FEE} TMT` : "",
      `<b>Итого:</b> ${money.format(total)}`,
    ];

    const message = messageParts.filter(Boolean).join("\n");

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Telegram API error: ${errorText}`);
    }

    return {
      ok: true,
      message: "Заказ принят. Мы скоро свяжемся для подтверждения.",
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        ok: false,
        message: error.issues[0]?.message || "Проверьте данные заказа",
      };
    }

    console.error("sendOrder failed", error);

    return {
      ok: false,
      message: "Не удалось отправить заказ. Попробуйте еще раз.",
    };
  }
}
