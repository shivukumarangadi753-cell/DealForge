import React from 'react';
import { User, Shield, Key, Database, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Breadcrumb from '../components/Breadcrumb';

export default function Settings() {
  const { user } = useAuth();
  const isAgency = user?.role === 'agency';

  return (
    <div>
      <Breadcrumb items={[
        { label: isAgency ? 'Agency Dashboard' : 'Client Portal', to: isAgency ? '/agency/dashboard' : '/client/dashboard' },
        { label: 'Settings & Security' }
      ]} />

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
          Platform Settings & Security
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Manage your credentials, role privileges, and infrastructure integrations.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        {/* Profile Card */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={18} color="var(--primary-blue)" />
            Account Information
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Full Name:</span>{' '}
              <strong>{user?.name}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Email Address:</span>{' '}
              <strong>{user?.email}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Platform Role:</span>{' '}
              <span className={`badge ${user?.role === 'agency' ? 'badge-info' : 'badge-success'}`}>
                {user?.role}
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>User ID:</span>{' '}
              <span style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{user?.id}</span>
            </div>
          </div>
        </div>

        {/* Security & Cryptography Card */}
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={18} color="var(--teal-accent)" />
            Security Mechanisms Active
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.8125rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
              <strong style={{ color: 'var(--text-main)' }}>✓ Salted HMAC-SHA256 OTP Verification</strong>
              <div style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Protects sensitive agreement acceptance with 5-minute expiry and attempt limit lockouts.
              </div>
            </div>

            <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
              <strong style={{ color: 'var(--text-main)' }}>✓ SHA-256 Contract Bitstream Sealing</strong>
              <div style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Computes cryptographic digests over actual file contents using Node.js crypto.
              </div>
            </div>

            <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
              <strong style={{ color: 'var(--text-main)' }}>✓ Scrypt Salted Password Storage</strong>
              <div style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Passwords hashed with 64-byte key derivations; plain-text passwords never stored.
              </div>
            </div>
          </div>
        </div>

        {/* AI & Database System Status */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h3 className="card-title" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Database size={18} color="var(--primary-blue)" />
            System Integration Status
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            <div style={{ padding: '1rem', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>PostgreSQL 16 Table Store</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--status-success)', fontWeight: 600 }}>Active & Transactional</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Full schema compliant: users, agency_profiles, proposals, deal_rooms, change_requests, contract_hashes.
              </div>
            </div>

            <div style={{ padding: '1rem', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>AI Intelligence Engines</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', fontWeight: 600 }}>Gemini 1.5 + Semantic Heuristics</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Completeness Checker & Scope Creep Detector operate seamlessly with Gemini or local semantic fallback.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
