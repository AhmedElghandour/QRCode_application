import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const qrcodes = await prisma.qRCode.findMany({
      include: {
        _count: {
          select: { scans: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(qrcodes);
  } catch (error) {
    console.error('Error fetching QR codes:', error);
    return NextResponse.json({ error: 'Failed to fetch QR codes' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, targetUrl } = body;

    if (!name || !targetUrl) {
      return NextResponse.json({ error: 'Name and Target URL are required' }, { status: 400 });
    }

    // Generate a random shortcode
    const shortCode = crypto.randomBytes(4).toString('hex');

    const qrCode = await prisma.qRCode.create({
      data: {
        name,
        targetUrl,
        shortCode,
      }
    });

    return NextResponse.json(qrCode, { status: 201 });
  } catch (error) {
    console.error('Error creating QR code:', error);
    return NextResponse.json({ error: 'Failed to create QR code' }, { status: 500 });
  }
}
