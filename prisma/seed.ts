import { PrismaClient } from "@prisma/client";
import { PRODUCTS, EXCLUSIVOS } from "../src/lib/sample-data";

const prisma = new PrismaClient();

async function main() {
  for (const p of PRODUCTS) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        tagline: p.tagline,
        description: p.description,
        priceCents: p.priceCents,
        images: JSON.stringify(p.images),
      },
      create: {
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        description: p.description,
        priceCents: p.priceCents,
        images: JSON.stringify(p.images),
      },
    });
  }

  for (const e of EXCLUSIVOS) {
    await prisma.limitedEdition.upsert({
      where: { slug: e.slug },
      update: {
        town: e.town,
        province: e.province,
        name: e.name,
        description: e.description,
        priceCents: e.priceCents,
        totalUnits: e.totalUnits,
        soldUnits: e.soldUnits,
        status: e.status,
        images: JSON.stringify(e.images),
      },
      create: {
        slug: e.slug,
        town: e.town,
        province: e.province,
        name: e.name,
        description: e.description,
        priceCents: e.priceCents,
        totalUnits: e.totalUnits,
        soldUnits: e.soldUnits,
        status: e.status,
        images: JSON.stringify(e.images),
      },
    });
  }

  console.log(`Seed completo: ${PRODUCTS.length} diseños fijos, ${EXCLUSIVOS.length} ediciones exclusivas.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
