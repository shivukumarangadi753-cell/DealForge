import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FolderLock, ArrowRight, FileText, MessageSquare, Shield, Clock } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function DealRooms() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dealRooms, setDealRooms] = useState([]);

  useEffect(() => {
    async function loadRooms() {
      try {
        const res = await api.getDealRooms();
        if (res.success && res.data) {
          setDealRooms(res.data.dealRooms || []);
        }
      } catch (err) {
        showToast('Failed to load Deal Rooms', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadRooms();
  }, []);

  const isAgency = user?.role === 'agency';

  return (
    <div>
      <Breadcrumb items={[
        { label: isAgency ? 'Agency Dashboard' : 'Client Portal', to: isAgency ? '/agency/dashboard' : '/client/dashboard' },
        { label: 'Digital Deal Rooms' }
      ]} />

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
          Digital Deal Rooms
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Private collaboration workspaces for contract execution, sealed documents, and negotiation audit trails.
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} height="60px" />
      ) : dealRooms.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <FolderLock size={40} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>No Active Deal Rooms</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            A Digital Deal Room is automatically established once a proposal is accepted and authorized.
          </p>
          <Link to={isAgency ? '/agency/proposals' : '/client/proposals'} className="btn btn-primary">
            View Proposals
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
          {dealRooms.map(room => (
            <div key={room.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span className="badge badge-success">
                    <Shield size={12} /> Active Workspace
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Created {new Date(room.created_at).toLocaleDateString()}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--deep-navy)', marginBottom: '0.5rem' }}>
                  {room.room_name}
                </h3>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                  Agency: <strong>{room.agencyName}</strong> • Client: <strong>{room.clientName}</strong>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '1rem',
                  padding: '0.75rem 1rem',
                  backgroundColor: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1.5rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-main)' }}>
                    <FileText size={16} color="var(--primary-blue)" />
                    <strong>{room.documentCount}</strong> Document(s)
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-main)' }}>
                    <MessageSquare size={16} color="var(--teal-accent)" />
                    <strong>{room.commentCount}</strong> Comment(s)
                  </div>
                </div>
              </div>

              <Link
                to={isAgency ? `/agency/deal-rooms/${room.id}` : `/client/deal-rooms/${room.id}`}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Enter Deal Room <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
