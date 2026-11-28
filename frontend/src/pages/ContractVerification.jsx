import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Shield,
  Upload,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Hash,
  Clock,
  Info
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function ContractVerification() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [contracts, setContracts] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [verifyFile, setVerifyFile] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);

  useEffect(() => {
    async function loadContracts() {
      try {
        const res = await api.getContracts();
        if (res.success && res.data?.contracts) {
          setContracts(res.data.contracts);
          if (res.data.contracts.length > 0) {
            setSelectedDocId(res.data.contracts[0].id);
          }
        }
      } catch (err) {
        showToast('Failed to load sealed contracts', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadContracts();
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!selectedDocId) {
      showToast('Please select a contract document.', 'error');
      return;
    }
    if (!verifyFile) {
      showToast('Please select a file to verify.', 'error');
      return;
    }

    setVerifying(true);
    setVerificationResult(null);

    try {
      const formData = new FormData();
      formData.append('file', verifyFile);

      const res = await api.verifyContractFile(selectedDocId, formData);
      if (res.success && res.data) {
        setVerificationResult(res.data);
        if (res.data.match) {
          showToast('Contract Integrity Verified!', 'success');
        } else {
          showToast('Contract Modification Detected!', 'error');
        }
      }
    } catch (err) {
      showToast(err.message || 'Verification failed', 'error');
    } finally {
      setVerifying(false);
    }
  };

  const isAgency = user?.role === 'agency';

  return (
    <div>
      <Breadcrumb items={[
        { label: isAgency ? 'Agency Dashboard' : 'Client Portal', to: isAgency ? '/agency/dashboard' : '/client/dashboard' },
        { label: 'Contract Verification (SHA-256)' }
      ]} />

      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <FileCheck2 size={24} color="var(--primary-blue)" />
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
            SHA-256 Contract Integrity Verification
          </h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Cryptographically verify whether a finalized contract or agreement has been modified, tampered with, or corrupted.
        </p>
      </div>

      {/* Security Disclaimer Alert */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        padding: '1rem 1.25rem',
        backgroundColor: '#EFF8FF',
        border: '1px solid #B2DDFF',
        borderRadius: 'var(--radius-md)',
        marginBottom: '2rem'
      }}>
        <Info size={20} color="#175CD3" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '0.8125rem', color: '#1849A9', lineHeight: 1.5 }}>
          <strong>Legal & Cryptographic Disclaimer:</strong> SHA-256 cryptographic verification validates that the exact bitstream of an uploaded file matches the trusted reference hash recorded in the Deal Room. It proves data integrity against modifications, but does not certify the legal validity of signatures or legal jurisdiction.
        </div>
      </div>

      {/* Main Verification Tool Card */}
      <div className="card" style={{ maxWidth: '840px', margin: '0 auto 2rem', padding: '2rem' }}>
        <h3 className="card-title" style={{ marginBottom: '1.25rem' }}>Verify Document Bitstream</h3>

        <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Select Sealed Contract Reference
            </label>
            <select
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              disabled={verifying}
            >
              {contracts.map(c => (
                <option key={c.id} value={c.id}>
                  {c.file_name} — Deal Room: {c.roomName} (SHA-256: {c.latestHash?.slice(0, 12)}...)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Upload File to Inspect (PDF, DOCX, etc.)
            </label>
            <input
              type="file"
              onChange={(e) => setVerifyFile(e.target.files[0])}
              disabled={verifying}
              required
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>
              The server will calculate the full SHA-256 digest of this file and compare it against the reference hash.
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={verifying || !verifyFile}
          >
            <FileCheck2 size={16} />
            {verifying ? 'Calculating Cryptographic Hash...' : 'Run Integrity Comparison'}
          </button>
        </form>
      </div>

      {/* Verification Result Display */}
      {verificationResult && (
        <div className="card" style={{
          maxWidth: '840px',
          margin: '0 auto 2rem',
          padding: '2rem',
          backgroundColor: '#FFFFFF',
          borderTop: `4px solid ${verificationResult.match ? 'var(--status-success)' : 'var(--status-error)'}`
        }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: verificationResult.match ? 'var(--status-success-bg)' : 'var(--status-error-bg)',
              color: verificationResult.match ? 'var(--status-success)' : 'var(--status-error)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 0.75rem'
            }}>
              {verificationResult.match ? <CheckCircle2 size={32} /> : <XCircle size={32} />}
            </div>

            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              color: verificationResult.match ? 'var(--status-success)' : 'var(--status-error)',
              marginBottom: '0.25rem'
            }}>
              {verificationResult.resultTitle}
            </h2>
            <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
              {verificationResult.message}
            </p>
          </div>

          {/* Hash Comparison Table */}
          <div style={{
            backgroundColor: 'var(--bg-subtle)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            marginBottom: '1.25rem'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Trusted Reference SHA-256 Hash (Deal Room):
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: 'var(--text-main)', wordBreak: 'break-all', fontWeight: 600, marginTop: '0.25rem' }}>
                {verificationResult.storedHash}
              </div>
            </div>

            <div style={{ borderTop: '1px dashed var(--border-light)', paddingTop: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Uploaded File Computed SHA-256 Hash:
              </div>
              <div style={{
                fontFamily: 'monospace',
                fontSize: '0.8125rem',
                color: verificationResult.match ? 'var(--status-success)' : 'var(--status-error)',
                wordBreak: 'break-all',
                fontWeight: 700,
                marginTop: '0.25rem'
              }}>
                {verificationResult.computedHash}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)', paddingTop: '0.5rem' }}>
              <span>Algorithm: <strong>SHA-256 (Node.js crypto)</strong></span>
              <span>Verified: <strong>{new Date(verificationResult.verifiedAt).toLocaleString()}</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* Stored Contract Hashes History */}
      <div className="card" style={{ maxWidth: '840px', margin: '0 auto' }}>
        <h3 className="card-title" style={{ marginBottom: '1rem' }}>Registered Sealed Contracts</h3>
        {contracts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No sealed contracts found. Documents uploaded in Deal Rooms are automatically sealed.
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Contract Document</th>
                  <th>Workspace</th>
                  <th>SHA-256 Reference Digest</th>
                  <th>Seal Date</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.file_name}</td>
                    <td>{c.roomName}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                      {c.latestHash ? `${c.latestHash.slice(0, 24)}...` : 'Unsealed'}
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
