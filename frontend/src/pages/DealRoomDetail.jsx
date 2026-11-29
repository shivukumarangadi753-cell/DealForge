import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FolderLock,
  FileText,
  MessageSquare,
  History,
  Upload,
  Download,
  Shield,
  Send,
  Users,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function DealRoomDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // File upload state
  const [uploadFile, setUploadFile] = useState(null);
  const [docType, setDocType] = useState('contract');
  const [uploading, setUploading] = useState(false);

  // Comment state
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const loadDealRoom = async () => {
    try {
      const res = await api.getDealRoomById(id);
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load Deal Room', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDealRoom();
  }, [id]);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) {
      showToast('Please select a file to upload.', 'error');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('documentType', docType);

      const res = await api.uploadDocument(id, formData);
      if (res.success) {
        showToast('Document uploaded and sealed with SHA-256!', 'success');
        setUploadFile(null);
        await loadDealRoom();
      }
    } catch (err) {
      showToast(err.message || 'File upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (docId, fileName) => {
    try {
      const blob = await api.downloadDocument(id, docId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast(`Downloading ${fileName}...`, 'info');
    } catch (err) {
      showToast('Could not download file', 'error');
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setPostingComment(true);
    try {
      const res = await api.addComment(id, commentText);
      if (res.success) {
        setCommentText('');
        await loadDealRoom();
      }
    } catch (err) {
      showToast(err.message || 'Failed to post message', 'error');
    } finally {
      setPostingComment(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={7} height="40px" />;
  }

  if (!data?.dealRoom) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>Deal Room not found or access unauthorized.</h3>
      </div>
    );
  }

  const { dealRoom, documents, comments, activities, members } = data;
  const isAgency = user?.role === 'agency';

  return (
    <div>
      <Breadcrumb items={[
        { label: isAgency ? 'Agency Dashboard' : 'Client Portal', to: isAgency ? '/agency/dashboard' : '/client/dashboard' },
        { label: 'Deal Rooms', to: isAgency ? '/agency/deal-rooms' : '/client/deal-rooms' },
        { label: dealRoom.room_name }
      ]} />

      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)' }}>
              {dealRoom.room_name}
            </h1>
            <span className="badge badge-success">
              <Shield size={12} /> {dealRoom.status.toUpperCase()}
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Collaborating: <strong>{dealRoom.agencyName}</strong> (Agency) & <strong>{dealRoom.clientName}</strong> (Client)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to={isAgency ? '/agency/contracts' : '/client/contracts'} className="btn btn-secondary">
            <Lock size={15} color="var(--primary-blue)" /> Verify File Hash
          </Link>
        </div>
      </div>

      {/* 5 Navigation Tabs */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '1px solid var(--border-light)',
        marginBottom: '1.5rem',
        overflowX: 'auto'
      }}>
        {[
          { key: 'overview', label: 'Overview', icon: FolderLock },
          { key: 'proposal', label: 'Approved Proposal', icon: FileText },
          { key: 'documents', label: `Documents (${documents.length})`, icon: Upload },
          { key: 'discussion', label: `Discussion (${comments.length})`, icon: MessageSquare },
          { key: 'activity', label: 'Activity Trail', icon: History },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '0.75rem 1.25rem',
                borderBottom: activeTab === tab.key ? '2px solid var(--primary-blue)' : '2px solid transparent',
                color: activeTab === tab.key ? 'var(--primary-blue)' : 'var(--text-secondary)',
                fontWeight: activeTab === tab.key ? 700 : 500,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease'
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Project Parameters</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Underlying Proposal:</span>{' '}
                <strong>{dealRoom.projectTitle}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Agreed Investment:</span>{' '}
                <strong style={{ color: 'var(--primary-blue)' }}>${Number(dealRoom.proposal?.price || 0).toLocaleString()}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Timeline:</span>{' '}
                <strong>{dealRoom.proposal?.timeline || 'Target Q1'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Room Initialized:</span>{' '}
                <strong>{new Date(dealRoom.created_at).toLocaleString()}</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Authorized Participants</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {members.map(m => (
                <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{m.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.email}</div>
                  </div>
                  <span className={`badge ${m.access_role === 'owner' ? 'badge-info' : 'badge-neutral'}`}>
                    {m.access_role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Approved Proposal */}
      {activeTab === 'proposal' && dealRoom.proposal && (
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{dealRoom.proposal.project_title}</h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Status: <strong>ACCEPTED</strong> • v{dealRoom.proposal.version}</p>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-blue)' }}>
              ${Number(dealRoom.proposal.price).toLocaleString()}
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.5rem' }}>Project Scope</h4>
            <div style={{ fontSize: '0.875rem', padding: '1rem', backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', whiteSpace: 'pre-line' }}>
              {dealRoom.proposal.scope}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.5rem' }}>Deliverables Roadmap</h4>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Deliverable</th>
                    <th>Target</th>
                    <th>Acceptance Criteria</th>
                  </tr>
                </thead>
                <tbody>
                  {(dealRoom.proposal.deliverables || []).map((d, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{d.name}</td>
                      <td>{d.expectedCompletion}</td>
                      <td style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>{d.acceptanceCriteria}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Documents Storage & SHA-256 Sealing */}
      {activeTab === 'documents' && (
        <div>
          {/* Upload Document Box */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Upload Project Document</h3>
            <form onSubmit={handleFileUpload} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr)) 120px', gap: '0.75rem', alignItems: 'center' }}>
              <div>
                <input
                  type="file"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  required
                />
              </div>

              <div>
                <select value={docType} onChange={(e) => setDocType(e.target.value)}>
                  <option value="contract">Finalized Contract (SHA-256 Sealed)</option>
                  <option value="nda">Non-Disclosure Agreement (NDA)</option>
                  <option value="sow">Statement of Work (SOW)</option>
                  <option value="proposal">Technical Specification</option>
                  <option value="supporting">Supporting Documentation</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" disabled={uploading}>
                <Upload size={16} /> {uploading ? 'Uploading...' : 'Upload & Seal'}
              </button>
            </form>
          </div>

          {/* Documents Table */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Stored & Cryptographically Sealed Documents</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>File Name</th>
                    <th>Type</th>
                    <th>SHA-256 Digest</th>
                    <th>Uploaded By</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map(doc => (
                    <tr key={doc.id}>
                      <td style={{ fontWeight: 600 }}>{doc.file_name}</td>
                      <td>
                        <span className="badge badge-info">{doc.document_type}</span>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {doc.sha256Hash ? `${doc.sha256Hash.slice(0, 16)}...` : 'Not sealed'}
                      </td>
                      <td style={{ fontSize: '0.8125rem' }}>{doc.uploaderName}</td>
                      <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        {new Date(doc.created_at).toLocaleDateString()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleDownload(doc.id, doc.file_name)}
                          title="Download actual file"
                        >
                          <Download size={14} /> Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Discussion Thread */}
      {activeTab === 'discussion' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>Deal Room Discussion</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '420px', overflowY: 'auto', marginBottom: '1.5rem', paddingRight: '0.5rem' }}>
            {comments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                No messages posted yet. Start the conversation below.
              </div>
            ) : (
              comments.map(c => (
                <div
                  key={c.id}
                  style={{
                    padding: '0.875rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: c.user_id === user.id ? 'var(--primary-blue-light)' : 'var(--bg-subtle)',
                    alignSelf: c.user_id === user.id ? 'flex-end' : 'flex-start',
                    maxWidth: '80%'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <strong style={{ fontSize: '0.8125rem', color: 'var(--text-main)' }}>{c.authorName}</strong>
                    <span className="badge badge-neutral" style={{ fontSize: '0.6875rem' }}>{c.authorRole}</span>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                      {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                    {c.message}
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handlePostComment} style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              placeholder="Type your message, query, or revision note..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={postingComment}
            />
            <button type="submit" className="btn btn-primary" disabled={postingComment || !commentText.trim()}>
              <Send size={16} /> Send
            </button>
          </form>
        </div>
      )}

      {/* Tab 5: Activity Log */}
      {activeTab === 'activity' && (
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '1rem' }}>Immutable Audit Log</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((act, i) => (
                  <tr key={act.id || i}>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(act.created_at).toLocaleString()}
                    </td>
                    <td>
                      <span className="badge badge-info">{act.activity_type}</span>
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>{act.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
