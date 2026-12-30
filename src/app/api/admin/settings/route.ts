import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { verifyAdminFromRequest } from '../../../../lib/storeServer';

export async function PUT(request: Request) {
  const admin = await verifyAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!prisma) {
    return NextResponse.json({ error: 'Prisma DATABASE_URL not configured' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      whatsappNumber?: string;
      whatsappDisplay?: string;
      address?: string;
      facebookPageName?: string;
      facebookPageUrl?: string;
      deliveryNote?: string;
    };

    const whatsappNumber = (body.whatsappNumber ?? '').replace(/\D/g, '');
    if (!whatsappNumber) {
      return NextResponse.json({ error: 'Valid WhatsApp number is required.' }, { status: 400 });
    }

    const updated = await prisma.siteSettings.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        whatsappNumber,
        whatsappDisplay: (body.whatsappDisplay ?? '').trim(),
        address: (body.address ?? '').trim(),
        facebookPageName: (body.facebookPageName ?? '').trim(),
        facebookPageUrl: (body.facebookPageUrl ?? '').trim(),
        deliveryNote: (body.deliveryNote ?? '').trim() || 'Delivery fee confirmed directly on WhatsApp.',
      },
      update: {
        whatsappNumber,
        whatsappDisplay: (body.whatsappDisplay ?? '').trim(),
        address: (body.address ?? '').trim(),
        facebookPageName: (body.facebookPageName ?? '').trim(),
        facebookPageUrl: (body.facebookPageUrl ?? '').trim(),
        deliveryNote: (body.deliveryNote ?? '').trim() || 'Delivery fee confirmed directly on WhatsApp.',
      },
    });

    return NextResponse.json(
      {
        settings: {
          whatsappNumber: updated.whatsappNumber,
          whatsappDisplay: updated.whatsappDisplay,
          address: updated.address,
          facebookPageName: updated.facebookPageName,
          facebookPageUrl: updated.facebookPageUrl,
          deliveryNote: updated.deliveryNote,
          updatedAt: updated.updatedAt.toISOString(),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update settings.' },
      { status: 500 },
    );
  }
}
