import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { verifyAdminFromRequest } from '../../../../../lib/storeServer';

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await verifyAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!prisma) {
    return NextResponse.json({ error: 'Prisma DATABASE_URL not configured' }, { status: 503 });
  }

  const { id } = await context.params;
  const trimmedId = id.trim();
  if (!trimmedId) {
    return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
  }

  await prisma.product.delete({ where: { id: trimmedId } });
  return NextResponse.json({ deleted: true }, { status: 200 });
}
