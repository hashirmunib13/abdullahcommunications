export type ProductType = 'used' | 'box' | 'acc';

export interface Product {
  /** Strapi documentId (or demo id) – used in URLs */
  id: string;
  type: ProductType;
  title: string;
  brand?: string;
  price: number;
  ram?: string;
  storage?: string;
  pta?: string;
  seal?: string;
  unlock?: string;
  battery?: string;
  color?: string;
  origin?: string;
  accCategory?: string;
  offer: boolean;
  /** When true, customers can order more than one (up to `stock`). Used phones are always 1. */
  quantityEnabled: boolean;
  stock: number;
  createdAt: string;
  images: string[];
  thumbs: string[];
  great: string[];
  notes: string[];
  specs?: string;
  verdict?: string;
}

export interface Settings {
  address: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  mapsUrl: string;
  deliveryPhone: number;
  deliveryAccessory: number;
  terms: string;
}

export interface CartLine {
  id: string;
  qty: number;
}

export interface OrderRequest {
  customer: { name: string; city: string; phone: string; address?: string };
  items: CartLine[];
  termsAccepted: boolean;
}

export interface OrderResponse {
  reference: string;
  total: number;
  demo: boolean;
}
