export type CartItemKind = "product" | "limited";

export interface CartItem {
  kind: CartItemKind;
  slug: string;
  name: string;
  town?: string;
  unitPriceCents: number;
  image: string | null;
  quantity: number;
  // Para ediciones limitadas: máximo disponible en el momento de añadirlo
  maxAvailable?: number;
}
