"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import {
  catalogTag,
  createProduct,
  deleteStoredProduct,
  getStoredProducts,
  productInputSchema,
  productSchema,
  updateStoredProduct,
  uploadProductImage,
} from "@/lib/productCatalog";
import { promoSections, type Product, type PromoSection } from "@/types/product";

type AdminActionResult = {
  ok: boolean;
  message: string;
};

const deleteSchema = z.object({
  id: z.string().min(1),
  adminPassword: z.string().min(1),
});

const updateSchema = productSchema.extend({
  adminPassword: z.string().min(1),
});

function assertAdminPassword(formData: FormData) {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  const password = String(formData.get("adminPassword") || "");

  if (!configuredPassword) {
    throw new Error("ADMIN_PASSWORD не задан на сервере");
  }

  if (password !== configuredPassword) {
    throw new Error("Неверный пароль администратора");
  }
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-+|-+$/g, "");

  return slug || crypto.randomUUID();
}

function readPromoSections(formData: FormData): PromoSection[] {
  const selected = formData.getAll("promoSections").map(String);

  return promoSections.filter((section) => selected.includes(section));
}

function readOptionalNumber(value: FormDataEntryValue | null) {
  const raw = String(value || "").trim();

  return raw ? Number(raw) : undefined;
}

async function saveUploadedImage(formData: FormData) {
  const file = formData.get("imageFile");

  if (!(file instanceof File) || file.size === 0) {
    return undefined;
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Загрузите фото в формате JPG, PNG или WebP");
  }

  if (file.size > 4 * 1024 * 1024) {
    throw new Error("Фото должно быть меньше 4 МБ");
  }

  return uploadProductImage(file);
}

async function readProductInput(formData: FormData, fallbackImage?: string) {
  const uploadedImage = await saveUploadedImage(formData);
  const image = uploadedImage || String(formData.get("image") || fallbackImage || "");

  return productInputSchema.parse({
    name: formData.get("name"),
    brand: formData.get("brand"),
    category: formData.get("category"),
    price: formData.get("price"),
    oldPrice: readOptionalNumber(formData.get("oldPrice")),
    image,
    stockStatus: formData.get("stockStatus"),
    promoSections: readPromoSections(formData),
    volume: formData.get("volume") || undefined,
    tag: formData.get("tag") || undefined,
  });
}

function refreshCatalog() {
  revalidateTag(catalogTag);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/category/[category]", "page");
}

export async function addProduct(
  formData: FormData,
): Promise<AdminActionResult> {
  try {
    assertAdminPassword(formData);
    const input = await readProductInput(formData);
    const products = await getStoredProducts();
    const baseId = slugify(`${input.brand}-${input.name}`);
    const id = products.some((product) => product.id === baseId)
      ? `${baseId}-${crypto.randomUUID().slice(0, 6)}`
      : baseId;

    await createProduct({ id, ...input } as Product);
    refreshCatalog();

    return { ok: true, message: "Товар добавлен в каталог" };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Не удалось добавить товар",
    };
  }
}

export async function updateProduct(
  formData: FormData,
): Promise<AdminActionResult> {
  try {
    assertAdminPassword(formData);

    const products = await getStoredProducts();
    const id = String(formData.get("id") || "");
    const currentProduct = products.find((product) => product.id === id);

    if (!currentProduct) {
      throw new Error("Товар не найден");
    }

    const input = await readProductInput(formData, currentProduct.image);
    const parsed = updateSchema.parse({
      id,
      ...input,
      adminPassword: formData.get("adminPassword"),
    });

    await updateStoredProduct({
      id: parsed.id,
      name: parsed.name,
      brand: parsed.brand,
      category: parsed.category,
      price: parsed.price,
      oldPrice: parsed.oldPrice,
      image: parsed.image,
      stockStatus: parsed.stockStatus,
      promoSections: parsed.promoSections,
      volume: parsed.volume || undefined,
      tag: parsed.tag || undefined,
    });
    refreshCatalog();

    return { ok: true, message: "Товар обновлен" };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Не удалось обновить товар",
    };
  }
}

export async function deleteProduct(
  formData: FormData,
): Promise<AdminActionResult> {
  try {
    const { id } = deleteSchema.parse({
      id: formData.get("id"),
      adminPassword: formData.get("adminPassword"),
    });

    assertAdminPassword(formData);

    await deleteStoredProduct(id);
    refreshCatalog();

    return { ok: true, message: "Товар удален" };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Не удалось удалить товар",
    };
  }
}
