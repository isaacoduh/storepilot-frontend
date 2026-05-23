export type Product = {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  status: "active" | "draft" | "archived";
  inventory: number;
  sku: string;
  imageUrl: string;
};

export const mockProducts: Product[] = [
  {
    slug: "linen-desk-lamp",
    name: "Linen Desk Lamp",
    shortDescription: "Warm ambient light for focused workspaces.",
    description:
      "A compact desk lamp with a linen shade and matte metal base. Designed for home offices, bedside tables, and modern work setups.",
    price: 79,
    currency: "USD",
    category: "Home Decor",
    status: "active",
    inventory: 18,
    sku: "SDL-001",
    imageUrl:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "walnut-monitor-stand",
    name: "Walnut Monitor Stand",
    shortDescription: "Raise your screen and reclaim desk space.",
    description:
      "Solid walnut monitor stand with a low-profile shelf for notebooks, keyboards, and accessories. Built for ergonomic desk setups.",
    price: 129,
    currency: "USD",
    category: "Workspace",
    status: "active",
    inventory: 9,
    sku: "WMS-002",
    imageUrl:
      "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "stone-ceramic-mug",
    name: "Stone Ceramic Mug",
    shortDescription: "Hand-finished mug with a clean, tactile feel.",
    description:
      "A durable ceramic mug with a soft matte glaze and comfortable grip. Suitable for coffee, tea, and all-day desk use.",
    price: 24,
    currency: "USD",
    category: "Kitchen",
    status: "active",
    inventory: 42,
    sku: "SCM-003",
    imageUrl:
      "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "charcoal-throw-blanket",
    name: "Charcoal Throw Blanket",
    shortDescription: "Soft woven texture for living rooms and bedrooms.",
    description:
      "Midweight throw blanket in a charcoal weave. Designed for comfort, layering, and a neutral modern interior palette.",
    price: 64,
    currency: "USD",
    category: "Home Decor",
    status: "draft",
    inventory: 12,
    sku: "CTB-004",
    imageUrl:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
  },
];

export function getProductBySlug(slug: string) {
  return mockProducts.find((product) => product.slug == slug);
}
