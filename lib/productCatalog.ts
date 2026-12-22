import { promises as fs } from "node:fs";
import path from "node:path";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { getSupabaseAdmin, hasSupabaseConfig } from "@/lib/supabaseServer";
import {
  productCategories,
  promoSections,
  stockStatuses,
  type Product,
} from "@/types/product";

const productsPath = path.join(process.cwd(), "data", "products.json");
export const productImagesBucket = "product-images";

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

type ProductRow = {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number | string;
  old_price: number | string | null;
  image: string;
  stock_status: string;
  promo_sections: string[] | null;
  volume: string | null;
  tag: string | null;
};

function rowToProduct(row: ProductRow): Product {
  return productSchema.parse({
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    oldPrice: row.old_price ?? undefined,
    image: row.image,
    stockStatus: row.stock_status,
    promoSections: row.promo_sections ?? [],
    volume: row.volume ?? undefined,
    tag: row.tag ?? undefined,
  });
}

function productToRow(product: Product) {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: product.price,
    old_price: product.oldPrice ?? null,
    image: product.image,
    stock_status: product.stockStatus,
    promo_sections: product.promoSections,
    volume: product.volume || null,
    tag: product.tag || null,
  };
}

async function getLocalProducts(): Promise<Product[]> {
  const raw = await fs.readFile(productsPath, "utf-8");
  const products = z.array(productSchema).parse(JSON.parse(raw));

  return products;
}

// Сколько ждать базу, прежде чем показать запасной каталог.
const catalogTimeoutMs = 4000;

export async function getStoredProducts(): Promise<Product[]> {
  if (!hasSupabaseConfig()) {
    return getLocalProducts();
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id,name,brand,category,price,old_price,image,stock_status,promo_sections,volume,tag",
    )
    .order("created_at", { ascending: false })
    .order("name", { ascending: true })
    .abortSignal(AbortSignal.timeout(catalogTimeoutMs));

  if (error) {
    throw new Error(`Не удалось загрузить товары из Supabase: ${error.message}`);
  }

  return z.array(z.custom<ProductRow>()).parse(data).map(rowToProduct);
}

export type Catalog = {
  products: Product[];
  // true, если база не ответила и показан каталог из data/products.json
  isFallback: boolean;
};

export async function getCatalog(): Promise<Catalog> {
  try {
    return { products: await getStoredProducts(), isFallback: false };
  } catch (error) {
    console.error("База недоступна, показан запасной каталог", error);

    return { products: await getLocalProducts(), isFallback: true };
  }
}

export const catalogTag = "catalog";

// Для витрины: не падает, если база недоступна, и помнит каталог 5 минут,
// чтобы посетители не ждали базу при каждом открытии страницы.
export const getProducts = unstable_cache(
  async (): Promise<Product[]> => (await getCatalog()).products,
  ["catalog-products"],
  { revalidate: 300, tags: [catalogTag] },
);

export async function writeProducts(products: Product[]) {
  if (!hasSupabaseConfig()) {
    await fs.mkdir(path.dirname(productsPath), { recursive: true });
    await fs.writeFile(productsPath, `${JSON.stringify(products, null, 2)}\n`);
    return;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("products")
    .upsert(products.map(productToRow), { onConflict: "id" });

  if (error) {
    throw new Error(`Не удалось сохранить товары в Supabase: ${error.message}`);
  }
}

export async function createProduct(product: Product) {
  if (!hasSupabaseConfig()) {
    const products = await getLocalProducts();
    await writeProducts([product, ...products]);
    return;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("products").insert(productToRow(product));

  if (error) {
    throw new Error(`Не удалось добавить товар в Supabase: ${error.message}`);
  }
}

export async function updateStoredProduct(product: Product) {
  if (!hasSupabaseConfig()) {
    const products = await getLocalProducts();
    await writeProducts(
      products.map((item) => (item.id === product.id ? product : item)),
    );
    return;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("products")
    .update(productToRow(product))
    .eq("id", product.id);

  if (error) {
    throw new Error(`Не удалось обновить товар в Supabase: ${error.message}`);
  }
}

export async function deleteStoredProduct(id: string) {
  if (!hasSupabaseConfig()) {
    const products = await getLocalProducts();
    await writeProducts(products.filter((product) => product.id !== id));
    return;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    throw new Error(`Не удалось удалить товар из Supabase: ${error.message}`);
  }
}

export async function uploadProductImage(file: File) {
  const extension = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  if (!hasSupabaseConfig()) {
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, fileName), bytes);

    return `/uploads/${fileName}`;
  }

  const supabase = getSupabaseAdmin();
  const objectPath = `products/${fileName}`;
  const { error } = await supabase.storage
    .from(productImagesBucket)
    .upload(objectPath, bytes, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    throw new Error(`Не удалось загрузить фото в Supabase Storage: ${error.message}`);
  }

  const { data } = supabase.storage
    .from(productImagesBucket)
    .getPublicUrl(objectPath);

  return data.publicUrl;
}
