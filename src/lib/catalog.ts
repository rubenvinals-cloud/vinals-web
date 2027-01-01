import type { LimitedEdition, Product } from "@prisma/client";
import { DEMO_MODE } from "./demo";
import { prisma } from "./prisma";
import { EXCLUSIVOS, PRODUCTS } from "./sample-data";

// Lectura del catálogo: base de datos en modo normal, datos de ejemplo en demo.

const DEMO_DATE = new Date(0);

const demoProducts: Product[] = PRODUCTS.map((p) => ({
  ...p,
  id: p.slug,
  images: JSON.stringify(p.images),
  active: true,
  createdAt: DEMO_DATE,
}));

const demoEditions: LimitedEdition[] = EXCLUSIVOS.map((e) => ({
  ...e,
  id: e.slug,
  images: JSON.stringify(e.images),
  createdAt: DEMO_DATE,
}));

export async function getActiveProducts(): Promise<Product[]> {
  if (DEMO_MODE) return demoProducts;
  return prisma.product.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (DEMO_MODE) return demoProducts.find((p) => p.slug === slug) ?? null;
  return prisma.product.findUnique({ where: { slug } });
}

export async function getEditions(take?: number): Promise<LimitedEdition[]> {
  if (DEMO_MODE) return demoEditions.slice(0, take);
  return prisma.limitedEdition.findMany({ orderBy: { createdAt: "asc" }, take });
}

export async function getEdition(slug: string): Promise<LimitedEdition | null> {
  if (DEMO_MODE) return demoEditions.find((e) => e.slug === slug) ?? null;
  return prisma.limitedEdition.findUnique({ where: { slug } });
}
