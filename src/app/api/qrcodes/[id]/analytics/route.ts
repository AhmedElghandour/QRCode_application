import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { subDays, startOfDay } from 'date-fns';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
    const qrCode = await prisma.qRCode.findUnique({
      where: { id },
      include: {
        scans: true
      }
    });

    if (!qrCode) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    const thirtyDaysAgo = subDays(new Date(), 30);
    const recentScans = qrCode.scans.filter(scan => scan.timestamp >= thirtyDaysAgo);

    // Group scans by date for chart
    const scansByDate: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const date = startOfDay(subDays(new Date(), i)).toISOString().split('T')[0];
      scansByDate[date] = 0;
    }

    recentScans.forEach(scan => {
      const dateStr = startOfDay(scan.timestamp).toISOString().split('T')[0];
      if (scansByDate[dateStr] !== undefined) {
        scansByDate[dateStr]++;
      }
    });

    const chartData = Object.entries(scansByDate).map(([date, scans]) => ({
      date,
      scans
    }));

    // Group by browser
    const browsers: Record<string, number> = {};
    qrCode.scans.forEach(scan => {
      const b = scan.browser || 'Unknown';
      browsers[b] = (browsers[b] || 0) + 1;
    });
    const browserData = Object.entries(browsers).map(([name, value]) => ({ name, value }));

    // Group by OS
    const operatingSystems: Record<string, number> = {};
    qrCode.scans.forEach(scan => {
      const o = scan.os || 'Unknown';
      operatingSystems[o] = (operatingSystems[o] || 0) + 1;
    });
    const osData = Object.entries(operatingSystems).map(([name, value]) => ({ name, value }));

    return NextResponse.json({
      qrCode,
      totalScans: qrCode.scans.length,
      chartData,
      browserData,
      osData
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
