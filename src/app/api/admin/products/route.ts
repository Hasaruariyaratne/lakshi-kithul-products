import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { mapPrismaProduct, verifyAdminFromRequest } from '../../../../lib/storeServer';

export async function GET(request: Request) {
  const admin = await verifyAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!prisma) {
    return NextResponse.json({ error: 'Prisma DATABASE_URL not configured' }, { status: 503 });
  }

  const rows = await prisma.product.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });

  return NextResponse.json({ products: rows.map(mapPrismaProduct) }, { status: 200 });
}

export async function POST(request: Request) {
  const admin = await verifyAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!prisma) {
    return NextResponse.json({ error: 'Prisma DATABASE_URL not configured' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      subtitle?: string;
      category?: string;
      sizeLabel?: string;
      priceLkr?: number;
      compareAtPriceLkr?: number | null;
      badge?: string | null;
      description?: string;
      highlights?: string[];
      servingIdeas?: string[];
      image?: string;
      imageAlt?: string;
      visualMode?: string;
      inStock?: boolean;
      isActive?: boolean;
      sortOrder?: number;
    };

    const id = (body.id ?? '').trim();
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
    }

    const priceLkr = Math.round(Number(body.priceLkr));
    if (!Number.isFinite(priceLkr) || priceLkr < 0) {
      return NextResponse.json({ error: 'Invalid priceLkr.' }, { status: 400 });
    }

    const compareRaw =
      body.compareAtPriceLkr !== undefined && body.compareAtPriceLkr !== null
        ? Math.round(Number(body.compareAtPriceLkr))
        : null;
    const compareAtPriceLkr =
      compareRaw !== null && Number.isFinite(compareRaw) && compareRaw > 0 ? compareRaw : null;

    const cleanList = (arr: unknown) =>
      Array.isArray(arr) ? arr.map((s) => String(s).trim()).filter(Boolean) : [];

    const saved = await prisma.product.upsert({
      where: { id },
      create: {
        id,
        name: (body.name ?? '').trim(),
        subtitle: (body.subtitle ?? '').trim(),
        category: body.category ?? 'treacle',
        sizeLabel: (body.sizeLabel ?? '').trim(),
        priceLkr,
        compareAtPriceLkr,
        badge: body.badge?.trim() || null,
        description: (body.description ?? '').trim(),
        highlights: cleanList(body.highlights),
        servingIdeas: cleanList(body.servingIdeas),
        imageUrl: (body.image ?? '').trim(),
        imageAlt: (body.imageAlt ?? body.name ?? '').trim(),
        visualMode: body.visualMode ?? 'bottle',
        inStock: body.inStock ?? true,
        isActive: body.isActive ?? true,
        sortOrder: Number.isFinite(body.sortOrder) ? Math.round(body.sortOrder!) : 0,
      },
      update: {
        name: (body.name ?? '').trim(),
        subtitle: (body.subtitle ?? '').trim(),
        category: body.category ?? 'treacle',
        sizeLabel: (body.sizeLabel ?? '').trim(),
        priceLkr,
        compareAtPriceLkr,
        badge: body.badge?.trim() || null,
        description: (body.description ?? '').trim(),
        highlights: cleanList(body.highlights),
        servingIdeas: cleanList(body.servingIdeas),
        imageUrl: (body.image ?? '').trim(),
        imageAlt: (body.imageAlt ?? body.name ?? '').trim(),
        visualMode: body.visualMode ?? 'bottle',
        inStock: body.inStock ?? true,
        isActive: body.isActive ?? true,
        sortOrder: Number.isFinite(body.sortOrder) ? Math.round(body.sortOrder!) : 0,
      },
    });

    return NextResponse.json({ product: mapPrismaProduct(saved) }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save product.' },
      { status: 500 },
    );
  }
}
