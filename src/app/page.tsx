'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, BarChart2, ExternalLink, QrCode, LogOut } from 'lucide-react';
import CreateQRModal from '@/components/CreateQRModal';

export default function Dashboard() {
  const [qrcodes, setQrcodes] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchQRCodes = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/qrcodes');
      if (res.ok) {
        const data = await res.json();
        setQrcodes(data);
      }
    } catch (error) {
      console.error('Failed to fetch QR codes', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQRCodes();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Failed to logout', err);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="title">QR Analytics</h1>
          <p className="subtitle">Manage and track your dynamic QR codes</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-secondary" onClick={handleLogout} title="Logout">
            <LogOut size={20} />
          </button>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={20} /> New QR Code
          </button>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          Loading your QR codes...
        </div>
      ) : qrcodes.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem' }}>
          <QrCode size={48} style={{ margin: '0 auto 1rem', color: 'var(--text-secondary)' }} />
          <h3>No QR codes yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', marginTop: '0.5rem' }}>
            Create your first dynamic QR code to start tracking analytics.
          </p>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            Create QR Code
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {qrcodes.map((qr) => {
            const qrUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/${qr.shortCode}`;
            
            return (
              <div key={qr.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ background: 'white', padding: '0.5rem', borderRadius: '8px' }}>
                    <QRCodeSVG value={qrUrl} size={80} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>{qr.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      <BarChart2 size={16} /> {qr._count?.scans || 0} scans
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                  <Link href={`/analytics/${qr.id}`} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                    Analytics
                  </Link>
                  <a href={qrUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '0.75rem', display: 'flex', alignItems: 'center' }} title="Test Link">
                    <ExternalLink size={20} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CreateQRModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchQRCodes} 
      />
    </div>
  );
}
