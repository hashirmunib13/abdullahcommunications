import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { STRAPI_TAG } from '@/lib/strapi';

/**
 * Strapi webhook target. In Strapi: Settings → Webhooks → Create
 *   URL:    https://YOUR-SITE/api/revalidate?secret=REVALIDATE_SECRET
 *   Events: Entry create / update / delete / publish / unpublish, Media create / update / delete
 * Every product change then shows on the site within seconds (otherwise it refreshes every 60s).
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get('secret') || req.headers.get('x-revalidate-secret');
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false, error: 'Invalid secret' }, { status: 401 });
  }
  revalidateTag(STRAPI_TAG, { expire: 0 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, revalidated: new Date().toISOString() });
}
