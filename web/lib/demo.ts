import { DEFAULT_TERMS } from './terms';
import type { Product, Settings } from './types';

/** Shown only when STRAPI_URL is not set, so the site can be previewed without a backend. */
export const DEFAULT_SETTINGS: Settings = {
  address: '10-A Ground Floor, Marhaba Tower, Karim Block Market, Lahore, Pakistan.',
  phone: '',
  whatsapp: '',
  instagram: '',
  facebook: '',
  tiktok: '',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Marhaba Tower, Karim Block Market, Lahore'),
  deliveryPhone: 1000,
  deliveryAccessory: 500,
  terms: DEFAULT_TERMS,
};

type Seed = Partial<Product> & Pick<Product, 'id' | 'type' | 'title' | 'price' | 'createdAt'>;
const p = (s: Seed): Product => ({
  offer: false,
  quantityEnabled: false,
  stock: 1,
  images: [],
  thumbs: [],
  great: [],
  notes: [],
  ...s,
});

export const DEMO_PRODUCTS: Product[] = [
  p({ id: '1', type: 'used', brand: 'Apple', title: 'iPhone 13 128GB Blue, clean condition', price: 145000, storage: '128 GB', pta: 'PTA Approved', seal: 'Seem Original', battery: '87%', color: 'Blue', offer: true, createdAt: '2026-11-20', great: ['Face ID works perfectly', 'Original screen'], notes: ['Small scratch on frame'], specs: '6.1" OLED, A15 Bionic, 12MP dual camera' }),
  p({ id: '2', type: 'used', brand: 'Samsung', title: 'Samsung Galaxy S21 Ultra 12/256 – bright display', price: 98000, ram: '12 GB', storage: '256 GB', pta: 'PTA Approved', seal: 'Opened', unlock: 'Factory Unlocked', createdAt: '2026-11-22', great: ['Excellent camera'], notes: ['Light screen burn at edge'], specs: '6.8" AMOLED 120Hz, Exynos 2100, 108MP camera' }),
  p({ id: '3', type: 'used', brand: 'Oppo', title: 'Oppo Reno 8 8/128 with box and charger', price: 48000, ram: '8 GB', storage: '128 GB', pta: 'Non-PTA', seal: 'Seem Original', unlock: 'JV', createdAt: '2026-11-18', great: ['Fast charging'], notes: ['Non-PTA, JV sim works'], specs: '6.4" AMOLED, Dimensity 1300, 50MP' }),
  p({ id: '4', type: 'used', brand: 'Apple', title: 'iPhone 11 64GB Black, sealed condition', price: 78000, storage: '64 GB', pta: 'Non-PTA', seal: 'Company Sealed', unlock: 'Factory Unlocked', battery: '100%', createdAt: '2026-11-24', great: ['Never opened'], notes: ['Non-PTA'], specs: '6.1" LCD, A13 Bionic' }),
  p({ id: '5', type: 'box', brand: 'Infinix', title: 'Infinix Note 30 8/256 – brand new box pack', price: 52000, ram: '8 GB', storage: '256 GB', pta: 'PTA Approved', seal: 'Company Packed', createdAt: '2026-11-23', specs: '6.78" IPS 120Hz, Helio G99, 64MP, 5000mAh', verdict: 'Great value for gaming and battery life. Recommended.' }),
  p({ id: '6', type: 'box', brand: 'Tecno', title: 'Tecno Spark 20 4/128 – box pack', price: 34000, ram: '4 GB', storage: '128 GB', pta: 'PTA Approved', seal: 'Repacked', color: 'Black', offer: true, quantityEnabled: true, stock: 5, createdAt: '2026-11-21', specs: '6.56" IPS 90Hz, Helio G85, 50MP', verdict: 'Best budget phone for everyday use.' }),
  p({ id: '7', type: 'box', brand: 'Samsung', title: 'Samsung Galaxy A15 6/128 – company packed', price: 46000, ram: '6 GB', storage: '128 GB', pta: 'Non-PTA', seal: 'Company Packed', createdAt: '2026-11-19', specs: '6.5" Super AMOLED, Helio G99, 50MP', verdict: 'Reliable choice with a great display.' }),
  p({ id: '8', type: 'acc', brand: 'Samsung', accCategory: 'Adapters / Chargers', title: 'Samsung 25W fast charger with Type-C cable', price: 2500, origin: 'Original', quantityEnabled: true, stock: 10, createdAt: '2026-11-25' }),
  p({ id: '9', type: 'acc', brand: 'Apple', accCategory: 'AirPods / Earbuds', title: 'AirPods Pro 2nd Gen, same as original', price: 4500, origin: 'Copy', color: 'White', offer: true, createdAt: '2026-11-17' }),
  p({ id: '10', type: 'acc', brand: 'Anker', accCategory: 'Power Banks', title: 'Anker 10000mAh power bank', price: 6500, origin: 'Original', quantityEnabled: true, stock: 4, createdAt: '2026-11-16' }),
  p({ id: '11', type: 'acc', accCategory: 'Cables', title: 'Type-C to Type-C braided cable 1m', price: 700, origin: 'Copy', quantityEnabled: true, stock: 30, createdAt: '2026-11-15' }),
];
