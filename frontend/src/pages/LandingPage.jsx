import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield,
  ArrowRight,
  CheckCircle2,
  FileText,
  Lock,
  GitPullRequestDraft,
  FolderLock,
  CheckSquare,
  Award,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LandingPage() {
  const { user, loginAsDemo } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleDemoLogin = async (role) => {
    try {
      await loginAsDemo(role);
      showToast(`Signed in as Demo ${role.toUpperCase()}`, 'success');
      navigate(role === 'agency' ? '/agency/dashboard' : '/client/dashboard');
    } catch (e) {
      showToast('Could not start demo session', 'error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFC' }}>
      {/* Top Header */}
      <header style={{
        height: '70px',
        borderBottom: '1px solid var(--border-light)',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 3rem',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="brand-icon">
            <Shield size={20} />
          </div>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.25rem', color: 'var(--deep-navy)' }}>
            DEALFORGE
          </span>
          <span className="badge badge-info" style={{ marginLeft: '0.5rem', fontSize: '0.6875rem' }}>
            Enterprise B2B SaaS
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user ? (
            <Link
              to={user.role === 'agency' ? '/agency/dashboard' : '/client/dashboard'}
              className="btn btn-primary"
            >
              Open Dashboard ({user.role}) <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary">
                Create Account
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section style={{
        padding: '4.5rem 2rem 3.5rem',
        maxWidth: '1100px',
        margin: '0 auto',
        textAlign: 'center'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.35rem 0.875rem',
          borderRadius: '9999px',
          backgroundColor: 'var(--primary-blue-light)',
          color: 'var(--primary-blue)',
          fontSize: '0.8125rem',
          fontWeight: 700,
          marginBottom: '1.5rem'
        }}>
          <Sparkles size={14} />
          Unified B2B Agency & Client Collaboration Platform
        </div>

        <h1 style={{
          fontSize: '3.25rem',
          fontWeight: 800,
          lineHeight: 1.15,
          color: 'var(--deep-navy)',
          marginBottom: '1.25rem',
          letterSpacing: '-0.03em'
        }}>
          Close IT agreements faster with <span style={{ color: 'var(--primary-blue)' }}>AI scope intelligence</span> and cryptographic trust.
        </h1>

        <p style={{
          fontSize: '1.15rem',
          color: 'var(--text-secondary)',
          maxWidth: '780px',
          margin: '0 auto 2.5rem',
          lineHeight: 1.6
        }}>
          DEALFORGE replaces disconnected email threads, ambiguous proposals, and unpaid scope creep with a unified platform for Capability Passports, AI Proposal Auditing, Digital Deal Rooms, and SHA-256 contract verification.
        </p>

        {/* Demo Fast-Launch Action Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
          maxWidth: '760px',
          margin: '0 auto 3rem',
          textAlign: 'left'
        }}>
          <div className="card card-hover" style={{ border: '2px solid var(--primary-blue)', backgroundColor: '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span className="badge badge-info">Agency Role</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Demo Account</span>
            </div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              Nexus Cloud Technologies
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Create proposals, audit with AI completeness checker, manage deal rooms, and evaluate scope change requests.
            </p>
            <button
              onClick={() => handleDemoLogin('agency')}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              Launch as Agency (Aarav Mehta) <ArrowRight size={16} />
            </button>
          </div>

          <div className="card card-hover" style={{ border: '2px solid var(--teal-accent)', backgroundColor: '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span className="badge badge-success">Client Role</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Demo Account</span>
            </div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              Acme Corporation
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Review proposals, approve with simulated 6-digit OTP verification, access deal rooms, and submit change requests.
            </p>
            <button
              onClick={() => handleDemoLogin('client')}
              className="btn btn-secondary"
              style={{ width: '100%', borderColor: 'var(--teal-accent)', color: 'var(--teal-accent)' }}
            >
              Launch as Client (Sarah Jenkins) <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* The 8 Core Features Showcase */}
      <section style={{
        padding: '4rem 2rem',
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid var(--border-light)',
        borderBottom: '1px solid var(--border-light)'
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.75rem' }}>
              All 8 Core Platform Features Integrated
            </h2>
            <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: '650px', margin: '0 auto' }}>
              Engineered end-to-end with real REST endpoints, AI analysis models, and cryptographic data verification.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem'
          }}>
            <div className="card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-blue)', marginBottom: '1rem' }}>
                <Award size={22} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>1. Capability Passport</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Structured agency portfolios highlighting engineering competencies, verified case studies, and certifications.
              </p>
            </div>

            <div className="card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-blue)', marginBottom: '1rem' }}>
                <FileText size={22} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>2. Proposal Builder</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                7-step commercial proposal wizard with structured deliverables, 100% milestone validation, and printable exports.
              </p>
            </div>

            <div className="card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--teal-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal-accent)', marginBottom: '1rem' }}>
                <FolderLock size={22} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>3. Digital Deal Room</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Authorized shared workspace for real document storage, downloads, threaded negotiation comments, and audit trails.
              </p>
            </div>

            <div className="card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--teal-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal-accent)', marginBottom: '1rem' }}>
                <Lock size={22} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>4. Simulated OTP Security</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Salted HMAC-SHA256 OTP challenges with 5-minute expiry and attempt lockouts protecting proposal authorizations.
              </p>
            </div>

            <div className="card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: '#FEF6EE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#B54708', marginBottom: '1rem' }}>
                <Shield size={22} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>5. SHA-256 Contract Integrity</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Verify whether a signed contract bitstream has been modified against trusted reference hashes using Node.js crypto.
              </p>
            </div>

            <div className="card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-blue-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-blue)', marginBottom: '1rem' }}>
                <CheckSquare size={22} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>6. AI Completeness Checker</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Evaluates proposal clarity across 12 dimensions, detects missing deliverables, and recommends advisory improvements.
              </p>
            </div>

            <div className="card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: '#FEE4E2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D92D20', marginBottom: '1rem' }}>
                <GitPullRequestDraft size={22} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>7. Change Request Detector</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Classifies post-approval requests: Already Included, Additional Scope, or Needs Clarification with cost & time impacts.
              </p>
            </div>

            <div className="card">
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--teal-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal-accent)', marginBottom: '1rem' }}>
                <Users size={22} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>8. Simplified Client Portal</h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Clean, non-technical interface for clients to review deliverables, approve proposals, and submit scope changes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '2.5rem 2rem',
        borderTop: '1px solid var(--border-light)',
        textAlign: 'center',
        fontSize: '0.8125rem',
        color: 'var(--text-muted)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Shield size={16} color="var(--primary-blue)" />
          <strong style={{ color: 'var(--deep-navy)' }}>DEALFORGE</strong> — B2B IT Agency & Client Collaboration Platform
        </div>
        <p>Built for production-quality hackathon demonstration. All 8 features functional with PostgreSQL schema & AI integration.</p>
      </footer>
    </div>
  );
}
