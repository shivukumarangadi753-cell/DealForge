/**
 * DEALFORGE Notifications Controller
 * Provides real-time and audit activity notifications for users.
 */

const { store, saveDevStore } = require('../../database/db');

async function getNotifications(req, res) {
  try {
    const userId = req.user.id;
    const agencyProfile = store.agency_profiles.find(p => p.user_id === userId);

    // Get rooms user participates in
    const userRooms = store.deal_rooms.filter(d =>
      d.client_id === userId || (agencyProfile && d.agency_id === agencyProfile.id) ||
      store.room_members.some(m => m.room_id === d.id && m.user_id === userId)
    );
    const roomIds = new Set(userRooms.map(r => r.id));

    // Get relevant activity logs
    const activities = store.activity_logs
      .filter(a => (a.room_id && roomIds.has(a.room_id)) || a.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 20);

    const notifications = activities.map(a => {
      const actor = store.users.find(u => u.id === a.user_id);
      return {
        id: a.id,
        title: a.activity_type.replace(/_/g, ' '),
        description: a.description,
        actorName: actor ? actor.name : 'System',
        createdAt: a.created_at,
        read: false,
      };
    });

    return res.status(200).json({
      success: true,
      data: { notifications },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Failed to retrieve notifications.' },
    });
  }
}

async function markAsRead(req, res) {
  return res.status(200).json({
    success: true,
    message: 'Notifications marked as read.',
  });
}

module.exports = {
  getNotifications,
  markAsRead,
};
