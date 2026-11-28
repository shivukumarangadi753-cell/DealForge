/**
 * DEALFORGE Capability Passport Controller
 * Manages Agency Profile, Technical Capabilities, Case Studies, and Certifications.
 */

const crypto = require('crypto');
const { store, saveDevStore } = require('../../database/db');

function calculateCompletion(profile, capabilities, caseStudies, certs) {
  let score = 0;
  if (profile.company_name) score += 15;
  if (profile.description && profile.description.length >= 20) score += 20;
  if (profile.website) score += 10;
  if (profile.contact_info && (profile.contact_info.email || profile.contact_info.phone)) score += 15;
  if (capabilities && capabilities.length >= 2) score += 20;
  else if (capabilities && capabilities.length === 1) score += 10;
  if (caseStudies && caseStudies.length >= 1) score += 10;
  if (certs && certs.length >= 1) score += 10;

  return Math.min(100, score);
}

async function getMyPassport(req, res) {
  try {
    const profile = store.agency_profiles.find(p => p.user_id === req.user.id);
    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Agency profile not found for current user.' },
      });
    }

    const capabilities = store.capability_items.filter(c => c.agency_id === profile.id);
    const caseStudies = store.case_studies.filter(c => c.agency_id === profile.id);
    const certifications = store.certifications.filter(c => c.agency_id === profile.id);
    const completionScore = calculateCompletion(profile, capabilities, caseStudies, certifications);

    return res.status(200).json({
      success: true,
      data: {
        profile,
        capabilities,
        caseStudies,
        certifications,
        completionScore,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch Capability Passport.' },
    });
  }
}

async function updateMyPassport(req, res) {
  try {
    let profile = store.agency_profiles.find(p => p.user_id === req.user.id);
    const now = new Date().toISOString();

    if (!profile) {
      profile = {
        id: crypto.randomUUID(),
        user_id: req.user.id,
        company_name: req.body.companyName || `${req.user.name}'s Agency`,
        description: '',
        contact_info: {},
        website: '',
        profile_info: {},
        created_at: now,
        updated_at: now,
      };
      store.agency_profiles.push(profile);
    }

    const { companyName, description, contactInfo, website, profileInfo, capabilities, caseStudies, certifications } = req.body;

    if (companyName) profile.company_name = companyName.trim();
    if (description !== undefined) profile.description = description.trim();
    if (contactInfo) profile.contact_info = contactInfo;
    if (website !== undefined) profile.website = website.trim();
    if (profileInfo) profile.profile_info = profileInfo;
    profile.updated_at = now;

    // Update capabilities if passed
    if (Array.isArray(capabilities)) {
      // Clear existing and replace
      store.capability_items = store.capability_items.filter(c => c.agency_id !== profile.id);
      capabilities.forEach(c => {
        store.capability_items.push({
          id: c.id || crypto.randomUUID(),
          agency_id: profile.id,
          category: c.category || 'General Engineering',
          service_name: c.service_name || c.serviceName || 'Service',
          description: c.description || '',
          supporting_details: c.supporting_details || c.supportingDetails || {},
          created_at: now,
          updated_at: now,
        });
      });
    }

    // Update case studies if passed
    if (Array.isArray(caseStudies)) {
      store.case_studies = store.case_studies.filter(c => c.agency_id !== profile.id);
      caseStudies.forEach(cs => {
        store.case_studies.push({
          id: cs.id || crypto.randomUUID(),
          agency_id: profile.id,
          project_name: cs.project_name || cs.projectName || 'Project Case Study',
          description: cs.description || '',
          technologies: Array.isArray(cs.technologies) ? cs.technologies : [],
          outcomes: cs.outcomes || '',
          created_at: now,
          updated_at: now,
        });
      });
    }

    // Update certifications if passed
    if (Array.isArray(certifications)) {
      store.certifications = store.certifications.filter(c => c.agency_id !== profile.id);
      certifications.forEach(cert => {
        store.certifications.push({
          id: cert.id || crypto.randomUUID(),
          agency_id: profile.id,
          certification_name: cert.certification_name || cert.certificationName || 'Certification',
          issuer: cert.issuer || 'Accrediting Organization',
          issue_date: cert.issue_date || cert.issueDate || now.split('T')[0],
          expiry_date: cert.expiry_date || cert.expiryDate || null,
          created_at: now,
        });
      });
    }

    saveDevStore();

    const updatedCaps = store.capability_items.filter(c => c.agency_id === profile.id);
    const updatedCases = store.case_studies.filter(c => c.agency_id === profile.id);
    const updatedCerts = store.certifications.filter(c => c.agency_id === profile.id);
    const completionScore = calculateCompletion(profile, updatedCaps, updatedCases, updatedCerts);

    return res.status(200).json({
      success: true,
      message: 'Capability Passport updated successfully.',
      data: {
        profile,
        capabilities: updatedCaps,
        caseStudies: updatedCases,
        certifications: updatedCerts,
        completionScore,
      },
    });
  } catch (err) {
    console.error('[Update Passport Error]', err);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to update Capability Passport.' },
    });
  }
}

async function getPassportById(req, res) {
  try {
    const { id } = req.params;
    const profile = store.agency_profiles.find(p => p.id === id);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Agency Capability Passport not found.' },
      });
    }

    const capabilities = store.capability_items.filter(c => c.agency_id === profile.id);
    const caseStudies = store.case_studies.filter(c => c.agency_id === profile.id);
    const certifications = store.certifications.filter(c => c.agency_id === profile.id);
    const completionScore = calculateCompletion(profile, capabilities, caseStudies, certifications);

    return res.status(200).json({
      success: true,
      data: {
        profile,
        capabilities,
        caseStudies,
        certifications,
        completionScore,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve Capability Passport.' },
    });
  }
}

module.exports = {
  getMyPassport,
  updateMyPassport,
  getPassportById,
};
