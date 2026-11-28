import React, { useState, useEffect } from 'react';
import {
  Award,
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Users,
  Plus,
  Trash2,
  Save,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Share2
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import Breadcrumb from '../components/Breadcrumb';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Modal from '../components/Modal';

export default function CapabilityPassport() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Form State
  const [companyName, setCompanyName] = useState('');
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [industry, setIndustry] = useState('');
  const [teamSize, setTeamSize] = useState(15);
  const [foundedYear, setFoundedYear] = useState(2021);

  const [capabilities, setCapabilities] = useState([]);
  const [caseStudies, setCaseStudies] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [completionScore, setCompletionScore] = useState(0);

  // Load existing passport
  useEffect(() => {
    async function loadPassport() {
      try {
        const res = await api.getMyPassport();
        if (res.success && res.data) {
          const { profile, capabilities: caps, caseStudies: cases, certifications: certs, completionScore: score } = res.data;
          setCompanyName(profile.company_name || '');
          setDescription(profile.description || '');
          setWebsite(profile.website || '');
          setEmail(profile.contact_info?.email || '');
          setPhone(profile.contact_info?.phone || '');
          setLocation(profile.contact_info?.location || '');
          setIndustry(profile.profile_info?.industry || '');
          setTeamSize(profile.profile_info?.teamSize || 15);
          setFoundedYear(profile.profile_info?.foundedYear || 2021);

          setCapabilities(caps || []);
          setCaseStudies(cases || []);
          setCertifications(certs || []);
          setCompletionScore(score || 0);
        }
      } catch (err) {
        showToast('Initialized new Capability Passport draft.', 'info');
      } finally {
        setLoading(false);
      }
    }

    loadPassport();
  }, []);

  const handleSave = async () => {
    if (!companyName.trim()) {
      showToast('Company Name is required', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        companyName: companyName.trim(),
        description: description.trim(),
        website: website.trim(),
        contactInfo: { email, phone, location },
        profileInfo: { industry, teamSize: Number(teamSize), foundedYear: Number(foundedYear) },
        capabilities,
        caseStudies,
        certifications,
      };

      const res = await api.updateMyPassport(payload);
      if (res.success && res.data) {
        setCompletionScore(res.data.completionScore);
        showToast('Capability Passport successfully updated and persisted!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to save Capability Passport', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Add capability item
  const addCapability = () => {
    setCapabilities([
      ...capabilities,
      {
        id: 'cap-' + Date.now(),
        category: 'Cloud & Infrastructure',
        service_name: '',
        description: '',
        supporting_details: { technologies: [] },
      },
    ]);
  };

  const removeCapability = (index) => {
    setCapabilities(capabilities.filter((_, i) => i !== index));
  };

  const updateCapability = (index, field, value) => {
    const updated = [...capabilities];
    updated[index][field] = value;
    setCapabilities(updated);
  };

  // Add Case Study
  const addCaseStudy = () => {
    setCaseStudies([
      ...caseStudies,
      {
        id: 'cs-' + Date.now(),
        project_name: '',
        description: '',
        technologies: [],
        outcomes: '',
      },
    ]);
  };

  const removeCaseStudy = (index) => {
    setCaseStudies(caseStudies.filter((_, i) => i !== index));
  };

  const updateCaseStudy = (index, field, value) => {
    const updated = [...caseStudies];
    updated[index][field] = value;
    setCaseStudies(updated);
  };

  // Add Certification
  const addCertification = () => {
    setCertifications([
      ...certifications,
      {
        id: 'cert-' + Date.now(),
        certification_name: '',
        issuer: '',
        issue_date: new Date().toISOString().split('T')[0],
        expiry_date: '',
      },
    ]);
  };

  const removeCertification = (index) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  const updateCertification = (index, field, value) => {
    const updated = [...certifications];
    updated[index][field] = value;
    setCertifications(updated);
  };

  if (loading) {
    return <LoadingSkeleton rows={7} height="40px" />;
  }

  return (
    <div>
      <Breadcrumb items={[{ label: 'Agency Dashboard', to: '/agency/dashboard' }, { label: 'Capability Passport' }]} />

      {/* Header and Completion Score Meter */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--deep-navy)', marginBottom: '0.25rem' }}>
            Agency Capability Passport
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            Showcase technical specializations, engineering standards, case studies, and enterprise accreditations.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setPreviewOpen(true)}
          >
            <Share2 size={16} /> Shareable Preview
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Profile Readiness Meter Banner */}
      <div className="card" style={{
        marginBottom: '2rem',
        backgroundColor: '#FFFFFF',
        borderLeft: '4px solid var(--primary-blue)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Sparkles size={18} color="var(--primary-blue)" />
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>
              Passport Completion Score: {completionScore}%
            </h3>
          </div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Proposals submitted with a 90%+ completed passport achieve 2.4x higher client acceptance velocity.
          </p>
        </div>

        <div style={{ width: '220px' }}>
          <div style={{
            height: '8px',
            borderRadius: '9999px',
            backgroundColor: '#E2E8F0',
            overflow: 'hidden',
            marginBottom: '0.375rem'
          }}>
            <div style={{
              height: '100%',
              width: `${completionScore}%`,
              backgroundColor: completionScore >= 80 ? 'var(--status-success)' : 'var(--primary-blue)',
              transition: 'width 0.3s ease'
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span>Readiness</span>
            <span>{completionScore >= 80 ? 'Client Ready' : 'In Progress'}</span>
          </div>
        </div>
      </div>

      {/* Section 1: Agency Core Identity */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 className="card-title" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Building2 size={18} color="var(--primary-blue)" />
          Agency Corporate Identity
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Agency Name *
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Nexus Cloud Technologies"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Website URL
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://agency.io"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Official Contact Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@agency.io"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 012-3456"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Primary Office Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bengaluru, India / San Francisco, CA"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Industry Focus
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. Enterprise Cloud, Fintech, HealthTech"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Engineering Team Size
            </label>
            <input
              type="number"
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              min={1}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
              Year Established
            </label>
            <input
              type="number"
              value={foundedYear}
              onChange={(e) => setFoundedYear(e.target.value)}
              min={1990}
            />
          </div>
        </div>

        <div style={{ marginTop: '1.25rem' }}>
          <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.375rem' }}>
            Company Capability Overview & Core Value Proposition
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your agency's core technical expertise, architecture philosophy, SLAs, and track record."
          />
        </div>
      </div>

      {/* Section 2: Technical Capabilities */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Technical Capabilities & Services</h3>
            <p className="card-subtitle">Itemized engineering offerings and frameworks</p>
          </div>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addCapability}>
            <Plus size={16} /> Add Competency
          </button>
        </div>

        {capabilities.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No capabilities added yet. Click "+ Add Competency" to highlight your technical services.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {capabilities.map((cap, idx) => (
              <div
                key={cap.id || idx}
                style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  backgroundColor: 'var(--bg-subtle)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--primary-blue)' }}>
                    Capability #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCapability(idx)}
                    style={{ color: 'var(--status-error)', display: 'flex', alignItems: 'center' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                      Category
                    </label>
                    <select
                      value={cap.category}
                      onChange={(e) => updateCapability(idx, 'category', e.target.value)}
                    >
                      <option value="Backend & Cloud">Backend & Cloud</option>
                      <option value="Frontend Engineering">Frontend Engineering</option>
                      <option value="DevOps & Security">DevOps & Security</option>
                      <option value="Data & AI Services">Data & AI Services</option>
                      <option value="Mobile Engineering">Mobile Engineering</option>
                      <option value="QA & Compliance">QA & Compliance</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                      Service Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Distributed Ledger Modernization"
                      value={cap.service_name || cap.serviceName || ''}
                      onChange={(e) => updateCapability(idx, 'service_name', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    Technical Details & Scope
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Describe implementation methodologies, uptime guarantees, or frameworks used."
                    value={cap.description || ''}
                    onChange={(e) => updateCapability(idx, 'description', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 3: Case Studies & Portfolio */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Portfolio & Proven Case Studies</h3>
            <p className="card-subtitle">Tangible evidence of past client delivery</p>
          </div>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addCaseStudy}>
            <Plus size={16} /> Add Case Study
          </button>
        </div>

        {caseStudies.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No case studies added yet. Click "+ Add Case Study" to highlight past successes.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {caseStudies.map((cs, idx) => (
              <div
                key={cs.id || idx}
                style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  backgroundColor: 'var(--bg-subtle)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--primary-blue)' }}>
                    Case Study #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCaseStudy(idx)}
                    style={{ color: 'var(--status-error)', display: 'flex', alignItems: 'center' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    Project Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Enterprise Fintech Core Ledger Migration"
                    value={cs.project_name || cs.projectName || ''}
                    onChange={(e) => updateCaseStudy(idx, 'project_name', e.target.value)}
                  />
                </div>

                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    Challenge & Solution Implemented
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Explain the technical constraints and the engineering solution provided."
                    value={cs.description || ''}
                    onChange={(e) => updateCaseStudy(idx, 'description', e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    Measurable Business Outcomes & Metrics
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 42% lower latency, SOC2 Type II audit readiness, zero downtime cutover"
                    value={cs.outcomes || ''}
                    onChange={(e) => updateCaseStudy(idx, 'outcomes', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 4: Certifications */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Certifications & Accreditations</h3>
            <p className="card-subtitle">Verified industry certifications</p>
          </div>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addCertification}>
            <Plus size={16} /> Add Certification
          </button>
        </div>

        {certifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No certifications added yet. Click "+ Add Certification" to list your team credentials.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {certifications.map((cert, idx) => (
              <div
                key={cert.id || idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr)) 40px',
                  gap: '0.75rem',
                  alignItems: 'center',
                  border: '1px solid var(--border-light)',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-subtle)'
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Certification Name
                  </label>
                  <input
                    type="text"
                    placeholder="AWS Solutions Architect"
                    value={cert.certification_name || cert.certificationName || ''}
                    onChange={(e) => updateCertification(idx, 'certification_name', e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Issuing Organization
                  </label>
                  <input
                    type="text"
                    placeholder="Amazon Web Services"
                    value={cert.issuer || ''}
                    onChange={(e) => updateCertification(idx, 'issuer', e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={cert.issue_date || cert.issueDate || ''}
                    onChange={(e) => updateCertification(idx, 'issue_date', e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeCertification(idx)}
                  style={{ color: 'var(--status-error)', display: 'flex', alignItems: 'center', marginTop: '1rem' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Shareable Passport Preview Modal */}
      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Public Capability Passport Preview" maxWidth="800px">
        <div style={{ padding: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--primary-blue)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.5rem'
            }}>
              {companyName ? companyName[0].toUpperCase() : 'A'}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{companyName || 'Agency Company'}</h2>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                {industry} • Founded {foundedYear} • {teamSize} Engineers • {location}
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.5rem' }}>Core Capabilities</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {capabilities.map((c, i) => (
                <span key={i} className="badge badge-info" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8125rem' }}>
                  {c.service_name || c.category}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.5rem' }}>Verified Accreditations</h4>
            {certifications.map((cert, i) => (
              <div key={i} style={{ fontSize: '0.8125rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                ✓ {cert.certification_name} — <em>{cert.issuer}</em> ({cert.issue_date})
              </div>
            ))}
          </div>

          <div style={{ marginTop: '2rem', textAlign: 'right' }}>
            <button className="btn btn-secondary" onClick={() => setPreviewOpen(false)}>
              Close Preview
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
