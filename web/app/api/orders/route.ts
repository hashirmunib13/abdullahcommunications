import { NextResponse } from 'next/server';
import { cleanPhone, deliveryFee, maxQty, PHONE_RE } from '@/lib/catalog';
import { createOrder, getProducts, getSettings, strapiEnabled } from '@/lib/strapi';
import type { OrderRequest, OrderResponse } from '@/lib/types';

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/**
 * Receives an order request from the checkout page, re-prices it from the
 * catalogue (never trusting prices from the browser) and saves it in Strapi.
 */
export async function POST(req: Request) {
  let body: OrderRequest;
  try {
    body = await req.json();
  } catch {
    return bad('Invalid request.');
  }

  const name = str(body?.customer?.name, 120);
  const city = str(body?.customer?.city, 80);
  const address = str(body?.customer?.address, 400);
  const phone = cleanPhone(str(body?.customer?.phone, 20));
  if (name.length < 2) return bad('Please enter your name.');
  if (city.length < 2) return bad('Please enter your city.');
  if (!PHONE_RE.test(phone)) return bad('Please enter a valid mobile number.');
  if (body?.termsAccepted !== true) return bad('Please accept the Terms & Conditions.');
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 50) return bad('Your cart is empty.');

  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const byId = new Map(products.map((p) => [p.id, p]));
  const items = [];
  for (const line of body.items) {
    const p = byId.get(str(line?.id, 64));
    if (!p) return bad('One of the items in your cart is no longer available. Please review your cart.', 409);
    const qty = Math.min(maxQty(p), Math.max(1, Math.floor(Number(line.qty) || 1)));
    items.push({ product: p, qty });
  }

  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const delivery = deliveryFee(items.map((i) => i.product), settings);
  const total = subtotal + delivery;
  const reference = 'AC-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.floor(Math.random() * 90 + 10);

  if (!strapiEnabled) {
    return NextResponse.json<OrderResponse>({ reference, total, demo: true });
  }

  try {
    await createOrder({
      reference,
      customerName: name,
      phone,
      city,
      address,
      // Snapshot of what was ordered, at the price shown to the customer.
      items: items.map(({ product: p, qty }) => ({
        productId: p.id,
        title: p.title,
        type: p.type,
        price: p.price,
        quantity: qty,
        lineTotal: p.price * qty,
      })),
      // Links the order to the products in the Strapi admin.
      products: { connect: items.map((i) => i.product.id) },
      subtotal,
      deliveryFee: delivery,
      total,
      termsAccepted: true,
      orderStatus: 'new',
    });
  } catch (e) {
    console.error('Order save failed', e);
    return bad('We couldn’t send your order right now. Please try again or call the shop.', 502);
  }

  return NextResponse.json<OrderResponse>({ reference, total, demo: false });
}
