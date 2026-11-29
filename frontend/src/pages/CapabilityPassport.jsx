import React, { useState, useEffect } from 'react';
import {
  Award,
  Globe,
  MapPin,
  Building2,
  Calendar,
  CheckCircle2,
  Share2,
  ExternalLink,
  Save,
  Plus,
  Trash2,
  Copy,
  Check,
} from 'lucide-react';
import { dealforgeApi } from '../services/dealforgeApi';
import { useToast } from '../context/ToastContext';

export default function CapabilityPassport() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('editor'); // 'editor' | 'preview'
  const [profile, setProfile] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await dealforgeApi.getAgencyProfile();
        setProfile(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    try {
      await dealforgeApi.updateAgencyProfile(profile);
      showToast('Capability Passport saved and published!', 'success');
    } catch (e) {
      showToast('Failed to save profile', 'error');
    }
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.origin + '/home#workflow');
    setCopied(true);
    showToast('Verified Capability Passport link copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 3000);
  };

  if (loading || !profile) {
    return (
      <div className="p-8 text-center text-xs text-slate-400 font-mono">
        Loading Capability Passport...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Agency Capability Passport
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
              Verified Issuer
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Publish verified technical capabilities, certified delivery track records, and ISO/SOC assurance for client proposals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Segmented View Toggle */}
          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all whitespace-nowrap shrink-0 ${
                activeTab === 'editor'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Profile Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 rounded-md font-semibold transition-all whitespace-nowrap shrink-0 ${
                activeTab === 'preview'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Shareable Preview
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {copied ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
            <span>{copied ? 'Copied Link' : 'Copy Share Link'}</span>
          </button>

          {activeTab === 'editor' && (
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs"
            >
              <Save size={14} />
              <span>Save & Publish</span>
            </button>
          )}
        </div>
      </div>

      {activeTab === 'preview' ? (
        /* PREVIEW MODE */
        <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-12 max-w-[960px] mx-auto shadow-xs space-y-10">
          <div className="flex flex-wrap justify-between items-start gap-6 border-b border-slate-200 pb-8">
            <div>
              <div className="text-xs font-mono text-teal-700 font-semibold mb-1">
                VERIFIED B2B AGENCY DOSSIER
              </div>
              <h2 className="text-3xl font-bold text-slate-900">{profile.name}</h2>
              <p className="text-sm text-slate-600 mt-1 max-w-[560px]">{profile.tagline}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-3 font-mono">
                <span className="flex items-center gap-1"><MapPin size={13} /> {profile.location}</span>
                <span className="flex items-center gap-1"><Building2 size={13} /> {profile.size}</span>
                <span className="flex items-center gap-1"><Calendar size={13} /> Est. {profile.foundedYear}</span>
              </div>
            </div>

            <div className="text-right">
              <a
                href={profile.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
              >
                <span>{profile.website}</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          {/* Overview */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono mb-2">
              Company Overview & Security Posture
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed max-w-[780px]">
              {profile.description}
            </p>
          </div>

          {/* Services Offered */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono mb-3">
              Core Technical Competencies
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {profile.services?.map((svc, i) => (
                <div key={i} className="flex items-start gap-2 p-2.5 rounded border border-slate-100 bg-slate-50/50">
                  <CheckCircle2 size={14} className="text-teal-700 mt-0.5 shrink-0" />
                  <span className="text-slate-800 font-medium">{svc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Technology Stacks */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono mb-3">
              Verified Engineering Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.technologies?.map((tech, i) => (
                <span key={i} className="px-3 py-1 rounded bg-slate-100 text-slate-800 font-mono text-xs font-semibold border border-slate-200">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Past Delivery Case Studies */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono mb-4">
              Audited Delivery Case Studies
            </h3>
            <div className="space-y-4">
              {profile.caseStudies?.map((cs) => (
                <div key={cs.id} className="p-5 rounded-lg border border-slate-200 bg-slate-50/30 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900 text-sm">
                    <span>{cs.title}</span>
                    <span className="font-mono text-slate-500 font-normal text-xs">{cs.duration}</span>
                  </div>
                  <div className="text-slate-600">Client: <strong>{cs.client}</strong></div>
                  <div className="text-slate-700"><strong>Challenge:</strong> {cs.challenges}</div>
                  <div className="text-slate-700"><strong>Solution:</strong> {cs.solution}</div>
                  <div className="text-emerald-700 font-semibold"><strong>Results:</strong> {cs.results}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-mono mb-3">
              Certifications & Compliance Audits
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {profile.certifications?.map((cert, i) => (
                <div key={i} className="p-3 rounded border border-slate-200 bg-white">
                  <div className="font-bold text-slate-900">{cert.name}</div>
                  <div className="text-[11px] text-slate-500">{cert.organization}</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">Issued: {cert.issueDate}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* EDITOR MODE */
        <div className="space-y-6 max-w-[960px]">
          {/* Card 1: Core Company Info */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider font-mono">
              Agency Company Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Agency Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={profile.tagline}
                  onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Headquarters / Location</label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company Website</label>
                <input
                  type="text"
                  value={profile.website}
                  onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company Overview</label>
              <textarea
                rows={3}
                value={profile.description}
                onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>

          {/* Card 2: Services Offered */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider font-mono">
              Services Offered
            </h3>

            <div className="space-y-2">
              {profile.services?.map((svc, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={svc}
                    onChange={(e) => {
                      const updated = [...profile.services];
                      updated[i] = e.target.value;
                      setProfile({ ...profile, services: updated });
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = profile.services.filter((_, idx) => idx !== i);
                      setProfile({ ...profile, services: updated });
                    }}
                    className="p-1 text-slate-400 hover:text-red-700"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setProfile({
                  ...profile,
                  services: [...(profile.services || []), 'New Service Offering'],
                })
              }
              className="text-xs font-semibold text-teal-700 hover:underline flex items-center gap-1"
            >
              <Plus size={14} />
              <span>Add Service Offering</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
