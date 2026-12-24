// @ts-nocheck
import sql from "./sql";

// Utility functions to create notifications for different events
export const createNotification = async (userId, title, message, type = 'info', priority = 'normal', actionUrl = null, relatedId = null) => {
  try {
    await sql(
      `INSERT INTO notifications (user_id, title, message, type, priority, action_url, related_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, title, message, type, priority, actionUrl, relatedId]
    );
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// Notification templates for different events
export const notificationTemplates = {
  // Booking notifications
  newBooking: (booking) => ({
    title: '📅 New Consultation Booking',
    message: `${booking.name} has booked a ${booking.service} consultation for ${booking.preferred_date}`,
    type: 'booking',
    priority: 'high',
    actionUrl: '/admin/bookings'
  }),

  bookingUpdated: (booking) => ({
    title: '📅 Booking Updated',
    message: `Booking #${booking.id} status changed to ${booking.status}`,
    type: 'booking',
    priority: 'normal',
    actionUrl: '/admin/bookings'
  }),

  // Message notifications
  newMessage: (message, conversation) => ({
    title: '💬 New Message',
    message: `New message in "${conversation.title}"`,
    type: 'message',
    priority: 'high',
    actionUrl: `/messages?conversation=${conversation.id}`,
    relatedId: message.id
  }),

  // Task notifications
  taskAssigned: (task) => ({
    title: '📋 Task Assigned',
    message: `You've been assigned: "${task.title}"`,
    type: 'task',
    priority: task.priority === 'high' ? 'urgent' : 'normal',
    actionUrl: '/projects',
    relatedId: task.id
  }),

  taskDueSoon: (task) => ({
    title: '⏰ Task Due Soon',
    message: `"${task.title}" is due soon`,
    type: 'task',
    priority: 'high',
    actionUrl: '/projects',
    relatedId: task.id
  }),

  taskCompleted: (task) => ({
    title: '✅ Task Completed',
    message: `"${task.title}" has been completed`,
    type: 'task',
    priority: 'normal',
    actionUrl: '/projects',
    relatedId: task.id
  }),

  // Project notifications
  projectStatusChange: (project) => ({
    title: '📊 Project Status Update',
    message: `"${project.name}" status changed to ${project.status}`,
    type: 'project',
    priority: 'normal',
    actionUrl: '/projects',
    relatedId: project.id
  }),

  // Team notifications
  teamMemberAdded: (member, team) => ({
    title: '👥 New Team Member',
    message: `${member.name} joined the ${team.name} team`,
    type: 'team',
    priority: 'normal',
    actionUrl: '/teams'
  }),

  // System notifications
  systemMaintenance: () => ({
    title: '🔧 System Maintenance',
    message: 'Scheduled maintenance will begin in 30 minutes',
    type: 'info',
    priority: 'urgent',
    actionUrl: null
  })
};

// Helper function to notify all admins
export const notifyAdmins = async (title, message, type = 'info', priority = 'normal', actionUrl = null) => {
  try {
    // Get all admin users (you might need to adjust this query based on your user roles)
    const admins = await sql(
      `SELECT DISTINCT u.id 
       FROM auth_users u 
       JOIN team_members tm ON u.id = tm.user_id 
       WHERE tm.role = 'admin' OR tm.role = 'owner'`
    );

    for (const admin of admins) {
      await createNotification(admin.id, title, message, type, priority, actionUrl);
    }
  } catch (error) {
    console.error('Error notifying admins:', error);
  }
};

// Helper function to notify specific team members
export const notifyTeamMembers = async (teamId, title, message, type = 'info', priority = 'normal', actionUrl = null) => {
  try {
    const members = await sql(
      `SELECT user_id FROM team_members WHERE team_id = $1`,
      [teamId]
    );

    for (const member of members) {
      await createNotification(member.user_id, title, message, type, priority, actionUrl);
    }
  } catch (error) {
    console.error('Error notifying team members:', error);
  }
};