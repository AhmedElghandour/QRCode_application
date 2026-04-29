import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

export async function GET(
  request: Request,
  { params }: { params: { shortCode: string } }
) {
  const { shortCode } = params;

  try {
    const qrCode = await prisma.qRCode.findUnique({
      where: { shortCode },
    });

    if (!qrCode) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    // Extract basic analytics info
    const headersList = headers();
    const userAgent = headersList.get('user-agent') || 'Unknown';
    // Simple basic parsing - in production you'd use a dedicated parser library
    const browser = userAgent.includes('Chrome') ? 'Chrome' : 
                   userAgent.includes('Firefox') ? 'Firefox' : 
                   userAgent.includes('Safari') && !userAgent.includes('Chrome') ? 'Safari' : 'Other';
    
    const os = userAgent.includes('Windows') ? 'Windows' :
               userAgent.includes('Mac OS') ? 'Mac OS' :
               userAgent.includes('Linux') ? 'Linux' :
               userAgent.includes('Android') ? 'Android' :
               userAgent.includes('iOS') ? 'iOS' : 'Other';

    // X-Forwarded-For is usually set by proxies/load balancers
    const ipAddress = headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'Unknown IP';
    const referrer = headersList.get('referer') || 'Direct';

    // Record the scan (do this asynchronously if possible, but await for simplicity)
    await prisma.scan.create({
      data: {
        qrCodeId: qrCode.id,
        ipAddress,
        userAgent,
        os,
        browser,
        referrer,
      }
    });

    // Perform the redirect
    return NextResponse.redirect(qrCode.targetUrl, 302);
  } catch (error) {
    console.error('Error handling redirect:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
