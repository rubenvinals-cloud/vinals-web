// Pruebas del flujo de compra de ediciones numeradas contra un Postgres real
// (los bloqueos de fila no se pueden comprobar con una base simulada).
// No usan claves reales ni llaman a Stripe. Ver "Pruebas" en el README.
import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import type { PrismaClient } from "@prisma/client";
import type StripeClient from "stripe";

const WEBHOOK_SECRET = "whsec_solo_para_pruebas";

let prisma: PrismaClient;
let stripe: StripeClient;
let webhook: (request: Request) => Promise<Response>;
let checkout: (request: Request) => Promise<Response>;
let stripeCalls: StripeClient.Checkout.SessionCreateParams[] = [];

before(async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.ok(url, "Falta TEST_DATABASE_URL (ver README)");
  // Las pruebas vacían las tablas: nunca deben apuntar a la base de la tienda.
  assert.match(
    new URL(url).pathname,
    /test/,
    "El nombre de la base de TEST_DATABASE_URL debe contener «test»"
  );
  process.env.DATABASE_URL = url;
  process.env.STRIPE_SECRET_KEY = "sk_test_ficticia";
  process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;

  ({ prisma } = await import("@/lib/prisma"));
  ({ stripe } = await import("@/lib/stripe"));
  ({ POST: webhook } = await import("@/app/api/webhook/route"));
  ({ POST: checkout } = await import("@/app/api/checkout/route"));

  stripe.checkout.sessions.create = (async (
    params: StripeClient.Checkout.SessionCreateParams
  ) => {
    stripeCalls.push(params);
    return { id: `cs_checkout_${stripeCalls.length}`, url: "https://stripe.test/pagar" };
  }) as unknown as typeof stripe.checkout.sessions.create;
});

beforeEach(async () => {
  stripeCalls = [];
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.limitedEdition.deleteMany();
  await prisma.product.deleteMany();
});

after(async () => {
  await prisma?.$disconnect();
});

function createEdition(slug: string, soldUnits: number, totalUnits = 50) {
  return prisma.limitedEdition.create({
    data: {
      slug,
      town: slug,
      province: "Teruel",
      name: `Serie ${slug}`,
      description: "",
      priceCents: 39900,
      images: "[]",
      status: "disponible",
      soldUnits,
      totalUnits,
    },
  });
}

function createOrder(
  sessionId: string,
  lines: { editionId: string; quantity?: number }[]
) {
  return prisma.order.create({
    data: {
      stripeSessionId: sessionId,
      totalCents: 39900,
      items: {
        create: lines.map(({ editionId, quantity = 1 }) => ({
          limitedEditionId: editionId,
          name: "Edición",
          quantity,
          unitPriceCents: 39900,
        })),
      },
    },
  });
}

function notification(
  sessionId: string,
  { type = "checkout.session.completed", paymentStatus = "paid", secret = WEBHOOK_SECRET } = {}
) {
  const payload = JSON.stringify({
    id: `evt_${sessionId}`,
    object: "event",
    type,
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        payment_status: paymentStatus,
        customer_details: { email: "cliente@example.com" },
      },
    },
  });
  const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
  return { payload, signature };
}

function send({ payload, signature }: { payload: string; signature?: string }) {
  return webhook(
    new Request("http://localhost/api/webhook", {
      method: "POST",
      body: payload,
      headers: signature ? { "stripe-signature": signature } : {},
    })
  );
}

function buy(items: unknown[]) {
  return checkout(
    new Request("http://localhost/api/checkout", {
      method: "POST",
      body: JSON.stringify({ items }),
    })
  );
}

const getEdition = (id: string) => prisma.limitedEdition.findUniqueOrThrow({ where: { id } });
const getOrder = (sessionId: string) =>
  prisma.order.findUniqueOrThrow({
    where: { stripeSessionId: sessionId },
    include: { items: true },
  });

test("un pago asigna soldUnits + 1 y marca el pedido como pagado", async () => {
  const edition = await createEdition("albarracin", 12);
  await createOrder("cs_1", [{ editionId: edition.id }]);

  assert.equal((await send(notification("cs_1"))).status, 200);

  const order = await getOrder("cs_1");
  assert.equal(order.status, "paid");
  assert.equal(order.customerEmail, "cliente@example.com");
  assert.equal(order.items[0].editionNumber, 13);
  const after = await getEdition(edition.id);
  assert.equal(after.soldUnits, 13);
  assert.equal(after.status, "disponible");
});

test("la edición tiene 50 unidades por defecto y la última la deja agotada", async () => {
  const edition = await prisma.limitedEdition.create({
    data: {
      slug: "ainsa", town: "Aínsa", province: "Huesca", name: "Serie Aínsa",
      description: "", priceCents: 1, images: "[]", status: "disponible", soldUnits: 49,
    },
  });
  assert.equal(edition.totalUnits, 50);
  await createOrder("cs_1", [{ editionId: edition.id }]);

  await send(notification("cs_1"));

  assert.equal((await getOrder("cs_1")).items[0].editionNumber, 50);
  const after = await getEdition(edition.id);
  assert.equal(after.soldUnits, 50);
  assert.equal(after.status, "agotado");
});

test("un aviso repetido no consume otro número", async () => {
  const edition = await createEdition("albarracin", 0);
  await createOrder("cs_1", [{ editionId: edition.id }]);

  await send(notification("cs_1"));
  assert.equal((await send(notification("cs_1"))).status, 200);

  assert.equal((await getEdition(edition.id)).soldUnits, 1);
  assert.equal((await getOrder("cs_1")).items[0].editionNumber, 1);
});

test("el mismo aviso recibido a la vez varias veces consume un solo número", async () => {
  const edition = await createEdition("albarracin", 0);
  await createOrder("cs_1", [{ editionId: edition.id }]);

  await Promise.all(Array.from({ length: 5 }, () => send(notification("cs_1"))));

  assert.equal((await getEdition(edition.id)).soldUnits, 1);
  assert.equal((await getOrder("cs_1")).items[0].editionNumber, 1);
});

test("un aviso que leyó el pedido antes de que otro lo cobrara no consume otro número", async (t) => {
  const edition = await createEdition("albarracin", 0);
  await createOrder("cs_1", [{ editionId: edition.id }]);

  // Fuerza el peor orden posible: los dos avisos leen el pedido aún pendiente
  // y solo entonces se ejecutan sus transacciones, una detrás de otra.
  const original = prisma.$transaction;
  const run = original.bind(prisma) as (arg: unknown) => Promise<unknown>;
  t.after(() => {
    prisma.$transaction = original;
  });
  let arrived = 0;
  let release = () => {};
  let queue: Promise<unknown> = new Promise<void>((resolve) => (release = resolve));
  prisma.$transaction = ((arg: unknown) => {
    if (++arrived === 2) release();
    return (queue = queue.then(() => run(arg)));
  }) as typeof prisma.$transaction;

  await Promise.all([send(notification("cs_1")), send(notification("cs_1"))]);

  assert.equal(arrived, 2);
  assert.equal((await getEdition(edition.id)).soldUnits, 1);
  assert.equal((await getOrder("cs_1")).items[0].editionNumber, 1);
});

test("compras simultáneas reciben números distintos y consecutivos", async () => {
  const edition = await createEdition("albarracin", 0);
  const ids = Array.from({ length: 5 }, (_, i) => `cs_${i}`);
  for (const id of ids) await createOrder(id, [{ editionId: edition.id }]);

  await Promise.all(ids.map((id) => send(notification(id))));

  const items = await prisma.orderItem.findMany({ orderBy: { editionNumber: "asc" } });
  assert.deepEqual(items.map((i) => i.editionNumber), [1, 2, 3, 4, 5]);
  assert.equal((await getEdition(edition.id)).soldUnits, 5);
});

test("dos pagos simultáneos de la última unidad: uno la recibe y el otro queda sin_stock", async () => {
  const edition = await createEdition("albarracin", 49);
  await createOrder("cs_a", [{ editionId: edition.id }]);
  await createOrder("cs_b", [{ editionId: edition.id }]);

  const responses = await Promise.all([send(notification("cs_a")), send(notification("cs_b"))]);
  assert.deepEqual(responses.map((r) => r.status), [200, 200]);

  const orders = [await getOrder("cs_a"), await getOrder("cs_b")];
  const winner = orders.find((o) => o.status === "paid");
  const loser = orders.find((o) => o.status === "sin_stock");
  assert.equal(winner?.items[0].editionNumber, 50);
  assert.ok(loser, "el segundo pedido debe quedar marcado para reembolso");
  assert.equal(loser.items[0].editionNumber, null);
  assert.equal(loser.customerEmail, "cliente@example.com");

  const after = await getEdition(edition.id);
  assert.equal(after.soldUnits, 50);
  assert.equal(after.status, "agotado");

  // Un reintento de Stripe no cambia el resultado
  await send(notification("cs_a"));
  await send(notification("cs_b"));
  assert.equal((await getOrder(loser.stripeSessionId)).status, "sin_stock");
  assert.equal((await getEdition(edition.id)).soldUnits, 50);
});

test("pedidos simultáneos con las mismas ediciones en orden inverso no se bloquean", async () => {
  const a = await createEdition("albarracin", 0);
  const b = await createEdition("alquezar", 0);
  for (let i = 0; i < 6; i++) {
    const lines = [{ editionId: a.id }, { editionId: b.id }];
    await createOrder(`cs_${i}`, i % 2 ? lines.reverse() : lines);
  }

  const responses = await Promise.all(
    Array.from({ length: 6 }, (_, i) => send(notification(`cs_${i}`)))
  );

  assert.ok(responses.every((r) => r.status === 200));
  assert.equal((await getEdition(a.id)).soldUnits, 6);
  assert.equal((await getEdition(b.id)).soldUnits, 6);
});

test("un pago aplazado no reserva número hasta que se cobra", async () => {
  const edition = await createEdition("albarracin", 0);
  await createOrder("cs_1", [{ editionId: edition.id }]);

  await send(notification("cs_1", { paymentStatus: "unpaid" }));
  assert.equal((await getOrder("cs_1")).status, "pending");
  assert.equal((await getEdition(edition.id)).soldUnits, 0);

  await send(notification("cs_1", { type: "checkout.session.async_payment_succeeded" }));
  const order = await getOrder("cs_1");
  assert.equal(order.status, "paid");
  assert.equal(order.items[0].editionNumber, 1);
});

test("se rechazan los avisos sin firma, con firma ajena, manipulados o caducados", async () => {
  const edition = await createEdition("albarracin", 0);
  await createOrder("cs_1", [{ editionId: edition.id }]);
  const valid = notification("cs_1");
  const expired = stripe.webhooks.generateTestHeaderString({
    payload: valid.payload,
    secret: WEBHOOK_SECRET,
    timestamp: Math.floor(Date.now() / 1000) - 3600,
  });

  const attempts = [
    { payload: valid.payload },
    notification("cs_1", { secret: "whsec_otro" }),
    { payload: valid.payload.replace("cliente@", "intruso@"), signature: valid.signature },
    { payload: valid.payload, signature: expired },
  ];
  for (const attempt of attempts) assert.equal((await send(attempt)).status, 400);

  assert.equal((await getOrder("cs_1")).status, "pending");
  assert.equal((await getEdition(edition.id)).soldUnits, 0);
});

test("el checkout no promete un número antes de cobrar", async () => {
  await createEdition("albarracin", 12);

  assert.equal((await buy([{ kind: "limited", slug: "albarracin", quantity: 1 }])).status, 200);

  const order = await getOrder("cs_checkout_1");
  assert.equal(order.items[0].editionNumber, null);
  const product = stripeCalls[0].line_items?.[0].price_data?.product_data;
  assert.doesNotMatch(product?.description ?? "", /13/);
});

test("el checkout no deja pedir más unidades de las que quedan, ni en líneas repetidas", async () => {
  await createEdition("albarracin", 49);
  const line = { kind: "limited", slug: "albarracin", name: "Albarracín", quantity: 1 };

  assert.equal((await buy([{ ...line, quantity: 2 }])).status, 400);
  assert.equal((await buy([line, line])).status, 400);
  assert.equal(stripeCalls.length, 0);
});

test("el checkout rechaza cantidades que no son enteros positivos", async () => {
  await createEdition("albarracin", 0);

  for (const quantity of [0, -1, 1.5, "1", null]) {
    const response = await buy([{ kind: "limited", slug: "albarracin", quantity }]);
    assert.equal(response.status, 400, `cantidad ${JSON.stringify(quantity)}`);
  }
  assert.equal(stripeCalls.length, 0);
});
