import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PRODUCTS = [
  {
    slug: "moncayo",
    name: "Moncayo",
    tagline: "El clásico de acero, para cada día",
    description:
      "Esfera minimalista, caja de acero de 40mm y correa de piel. El diseño insignia de Viñals: pensado para no pasar de moda.",
    priceCents: 24900,
    images: [],
  },
  {
    slug: "pirineo",
    name: "Pirineo",
    tagline: "Resistente, deportivo, versátil",
    description:
      "Caja de 42mm con bisel resistente y correa intercambiable de silicona y piel. Preparado para el día a día activo.",
    priceCents: 28900,
    images: [],
  },
  {
    slug: "ebro",
    name: "Ebro",
    tagline: "La elegancia en su versión más fina",
    description:
      "Perfil ultrafino de 38mm, esfera de sol y brazalete de malla milanesa. El reloj de vestir de la colección Viñals.",
    priceCents: 25900,
    images: [],
  },
];

const EXCLUSIVOS = [
  {
    slug: "albarracin",
    town: "Albarracín",
    province: "Teruel",
    name: "Serie Albarracín",
    description:
      "Inspirado en el color rojizo de la tierra y las murallas medievales de Albarracín. Esfera texturizada y caja en tono cobre envejecido. Edición numerada de 50 unidades.",
    priceCents: 39900,
    totalUnits: 50,
    soldUnits: 12,
    status: "disponible",
    images: [],
  },
  {
    slug: "alquezar",
    town: "Alquézar",
    province: "Huesca",
    name: "Serie Alquézar",
    description:
      "Un homenaje al desfiladero del río Vero y su colegiata. Esfera azul profundo con detalles en plata envejecida. Edición numerada de 50 unidades.",
    priceCents: 39900,
    totalUnits: 50,
    soldUnits: 3,
    status: "disponible",
    images: [],
  },
  {
    slug: "aisa",
    town: "Aínsa",
    province: "Huesca",
    name: "Serie Aínsa",
    description:
      "La piedra y los tejados del casco histórico de Aínsa, traducidos a una esfera gris pizarra con caja en acero cepillado. Edición numerada de 50 unidades.",
    priceCents: 39900,
    totalUnits: 50,
    soldUnits: 0,
    status: "proximamente",
    images: [],
  },
  {
    slug: "sos-del-rey-catolico",
    town: "Sos del Rey Católico",
    province: "Zaragoza",
    name: "Serie Sos del Rey Católico",
    description:
      "Dedicada a la villa natal de Fernando el Católico. Esfera marfil con numeración romana y caja en tono bronce. Edición numerada de 50 unidades.",
    priceCents: 42900,
    totalUnits: 50,
    soldUnits: 0,
    status: "proximamente",
    images: [],
  },
];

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
      // soldUnits y status no se tocan: repetir el seed no debe borrar ventas reales
      update: {
        town: e.town,
        province: e.province,
        name: e.name,
        description: e.description,
        priceCents: e.priceCents,
        totalUnits: e.totalUnits,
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
