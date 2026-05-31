import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  productCategories,
  promoSections,
  stockStatuses,
  type Product,
} from "@/types/product";

const productsPath = path.join(process.cwd(), "data", "products.json");

const imageSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (value) => value.startsWith("/uploads/") || /^https?:\/\//.test(value),
    "Добавьте ссылку на фото или загрузите файл",
  );

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2),
  brand: z.string().trim().min(2),
  category: z.enum(productCategories),
  price: z.coerce.number().positive(),
  oldPrice: z.coerce.number().positive().optional(),
  image: imageSchema,
  stockStatus: z.enum(stockStatuses).default("in_stock"),
  promoSections: z.array(z.enum(promoSections)).default([]),
  volume: z.string().trim().optional().or(z.literal("")),
  tag: z.string().trim().optional().or(z.literal("")),
});

export const productInputSchema = productSchema.omit({ id: true });

export async function getProducts(): Promise<Product[]> {
  const raw = await fs.readFile(productsPath, "utf-8");
  const products = z.array(productSchema).parse(JSON.parse(raw));

  return products.sort((a, b) => a.brand.localeCompare(b.brand, "ru"));
}

export async function writeProducts(products: Product[]) {
  await fs.mkdir(path.dirname(productsPath), { recursive: true });
  await fs.writeFile(productsPath, `${JSON.stringify(products, null, 2)}\n`);
}
