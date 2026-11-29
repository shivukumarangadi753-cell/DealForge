/**
 * DEALFORGE - Main Backend Server Application
 * REST API architecture with role-based access control, file handling,
 * AI service pipelines, and transactional database connectivity.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Database initialization
const db = require('../database/db');
const { store, saveDevStore } = db;

// Route imports
const authRoutes = require('./routes/authRoutes');
const capabilityRoutes = require('./routes/capabilityRoutes');
const proposalRoutes = require('./routes/proposalRoutes');
const dealRoomRoutes = require('./routes/dealRoomRoutes');
const otpRoutes = require('./routes/otpRoutes');
const contractRoutes = require('./routes/contractRoutes');
const changeRequestRoutes = require('./routes/changeRequestRoutes');
const clientPortalRoutes = require('./routes/clientPortalRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Ensure upload directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'DEALFORGE API is healthy and operational',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    databaseMode: db.pool ? 'PostgreSQL' : 'Embedded Schema Store',
    aiEngine: process.env.GEMINI_API_KEY ? 'Gemini 1.5 + Fallback' : 'Semantic Heuristic Engine',
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/capabilities', capabilityRoutes);
app.use('/api/proposals', proposalRoutes);
app.use('/api/deal-rooms', dealRoomRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/change-requests', changeRequestRoutes);
app.use('/api/client-portal', clientPortalRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userRoutes);

// Direct Completeness Route (API contract: /api/ai/completeness/analyze)
const { analyzeProposal } = require('../ai/completeness_checker/completenessService');
const { generateDiscoveryQuestions } = require('../ai/question_generator/proposalQuestionService');
const { authenticateToken } = require('./middleware/auth');
app.post('/api/ai/completeness/analyze', authenticateToken, async (req, res) => {
  try {
    let proposalData = null;
    const proposalId = req.body.proposalId || req.body.id;

    if (proposalId) {
      proposalData = store.proposals.find(p => p.id === proposalId || p.code === proposalId);
    }

    if (!proposalData) {
      if (req.body.proposal) {
        proposalData = req.body.proposal;
      } else if (req.body.text || req.body.scope || req.body.description) {
        proposalData = {
          project_title: req.body.title || req.body.project_title || 'Direct Entry Proposal Draft',
          description: req.body.description || req.body.text || '',
          scope: req.body.scope || req.body.text || '',
          deliverables: req.body.deliverables || [],
          price: Number(req.body.price || 0),
          timeline: req.body.timeline || '',
          payment_milestones: req.body.payment_milestones || [],
          terms: req.body.terms || '',
        };
      } else {
        proposalData = req.body;
      }
    }

    const analysis = await analyzeProposal(proposalData);

    if (store.completeness_analyses) {
      store.completeness_analyses.push({
        id: crypto.randomUUID(),
        user_id: req.user.id,
        proposal_id: proposalData?.id || null,
        score: analysis.score,
        overall_status: analysis.overallStatus,
        analysis_method: analysis.analysisMethod,
        created_at: new Date().toISOString(),
      });
      saveDevStore();
    }

    return res.status(200).json({
      success: true,
      data: {
        proposalId: proposalData?.id || null,
        proposalTitle: proposalData?.project_title || proposalData?.title || 'Proposal Draft',
        ...analysis,
      },
    });
  } catch (err) {
    console.error('[AI Completeness Endpoint Error]', err);
    return res.status(500).json({ success: false, error: { code: 'AI_ERROR', message: err.message } });
  }
});

// Direct Probing Questions Route from Description
app.post('/api/ai/proposals/generate-questions', authenticateToken, async (req, res) => {
  try {
    const { description, projectTitle } = req.body;
    if (!description || !description.trim()) {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Description is required' } });
    }
    const questions = await generateDiscoveryQuestions(description, projectTitle);
    return res.status(200).json({ success: true, data: questions });
  } catch (err) {
    return res.status(500).json({ success: false, error: { code: 'AI_ERROR', message: err.message } });
  }
});

// Serve frontend build if dist folder exists
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
}

// Centralized 404 Handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `The requested endpoint ${req.method} ${req.originalUrl} does not exist on this server.`,
    },
  });
});

// Serve SPA index.html for non-API client routes
if (fs.existsSync(frontendDist)) {
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Centralized Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Error Handler]', err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message || 'An unexpected internal server error occurred.',
      details: process.env.NODE_ENV !== 'production' ? err.stack : undefined,
    },
  });
});

// Start Server
if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 DEALFORGE Backend Service Online on Port ${PORT}`);
    console.log(`📡 Base API URL: http://localhost:${PORT}/api`);
    console.log(`🔒 Security: HMAC-SHA256 OTP & SHA-256 Contract Sealing Active`);
    console.log(`🤖 AI Modules: Completeness Checker & Change Request Detector Loaded`);
    console.log(`====================================================`);
  });
}

module.exports = app;
