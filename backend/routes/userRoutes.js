const express = require('express');
const router = express.Router();
const { store } = require('../../database/db');
const { authenticateToken } = require('../middleware/auth');

// List registered clients for proposal selection
router.get('/clients', authenticateToken, (req, res) => {
  const clients = store.users
    .filter(u => u.role === 'client')
    .map(u => ({ id: u.id, name: u.name, email: u.email }));
  return res.status(200).json({ success: true, data: { clients } });
});

// List registered agencies
router.get('/agencies', authenticateToken, (req, res) => {
  const agencies = store.agency_profiles.map(p => {
    const user = store.users.find(u => u.id === p.user_id);
    return {
      id: p.id,
      companyName: p.company_name,
      contactEmail: p.contact_info?.email || (user ? user.email : ''),
      website: p.website,
    };
  });
  return res.status(200).json({ success: true, data: { agencies } });
});

module.exports = router;
