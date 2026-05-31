export const productCategories = [
  "care",
  "makeup",
  "tone",
  "cleansing",
  "spf",
  "hair",
  "sets",
] as const;

export type ProductCategory = (typeof productCategories)[number];

export const categoryLabels: Record<ProductCategory, string> = {
  care: "Уход",
  makeup: "Макияж",
  tone: "Тональные",
  cleansing: "Очищение",
  spf: "SPF",
  hair: "Волосы",
  sets: "Наборы",
};

export const stockStatuses = ["in_stock", "low_stock", "out_of_stock"] as const;

export type StockStatus = (typeof stockStatuses)[number];

export const stockStatusLabels: Record<StockStatus, string> = {
  in_stock: "В наличии",
  low_stock: "Заканчивается",
  out_of_stock: "Нет в наличии",
};

export const promoSections = ["hit", "new", "discount"] as const;

export type PromoSection = (typeof promoSections)[number];

export const promoSectionLabels: Record<PromoSection, string> = {
  hit: "Хиты",
  new: "Новинки",
  discount: "Скидки",
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  image: string;
  stockStatus: StockStatus;
  promoSections: PromoSection[];
  oldPrice?: number;
  volume?: string;
  tag?: string;
};

export type CartItem = Product & {
  quantity: number;
};
