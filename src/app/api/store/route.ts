import { NextResponse } from 'next/server';
import { getInitialStoreData } from '../../../lib/storeServer';

export async function GET() {
  const data = await getInitialStoreData();
  return NextResponse.json(data, { status: 200 });
}
