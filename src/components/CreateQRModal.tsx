'use client';

import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import styles from './CreateQRModal.module.css';

interface CreateQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateQRModal({ isOpen, onClose, onSuccess }: CreateQRModalProps) {
  const [name, setName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/qrcodes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, targetUrl }),
      });

      if (!res.ok) {
        throw new Error('Failed to create QR code');
      }

      onSuccess();
      onClose();
      setName('');
      setTargetUrl('');
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Create QR Code</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {error && <p style={{ color: '#ff4d4f', marginBottom: '1rem' }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="name">Campaign / Reference Name</label>
            <input
              type="text"
              id="name"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Summer Promo 2026"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="targetUrl">Target URL (Destination)</label>
            <input
              type="url"
              id="targetUrl"
              className="input-field"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://example.com/promo"
              required
            />
          </div>

          <div className={styles.actions}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isLoading}>
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Generate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
