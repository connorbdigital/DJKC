// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { createNotification } from "@/app/api/utils/notifications";

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Sample notifications to create
    const sampleNotifications = [
      {
        title: '🎉 Welcome to the Notification System!',
        message: 'You can now receive real-time updates about your business activities.',
        type: 'info',
        priority: 'normal'
      },
      {
        title: '📅 New Consultation Booking',
        message: 'John Smith has booked a Website Development consultation for tomorrow.',
        type: 'booking',
        priority: 'high',
        actionUrl: '/admin/bookings'
      },
      {
        title: '📋 Task Due Soon',
        message: 'Your task "Update portfolio website" is due in 2 hours.',
        type: 'task',
        priority: 'urgent',
        actionUrl: '/projects'
      },
      {
        title: '💬 New Message',
        message: 'Sarah Wilson sent a message about the mobile app project.',
        type: 'message',
        priority: 'high',
        actionUrl: '/messages'
      },
      {
        title: '📊 Project Status Update',
        message: 'E-commerce Platform project has been moved to testing phase.',
        type: 'project',
        priority: 'normal',
        actionUrl: '/projects'
      },
      {
        title: '👥 New Team Member',
        message: 'Alex Johnson has joined the Development team.',
        type: 'team',
        priority: 'normal',
        actionUrl: '/teams'
      },
      {
        title: '⚠️ System Maintenance',
        message: 'Scheduled maintenance will begin in 30 minutes. Expected downtime: 15 minutes.',
        type: 'info',
        priority: 'urgent'
      },
      {
        title: '✅ Task Completed',
        message: 'Maria completed the "Design landing page mockup" task.',
        type: 'task',
        priority: 'low',
        actionUrl: '/projects'
      }
    ];

    // Create notifications for the current user
    for (const notification of sampleNotifications) {
      await createNotification(
        session.user.id,
        notification.title,
        notification.message,
        notification.type,
        notification.priority,
        notification.actionUrl || null
      );
    }

    return Response.json({ 
      success: true, 
      message: `Created ${sampleNotifications.length} sample notifications`,
      count: sampleNotifications.length 
    });
  } catch (error) {
    console.error('Error creating sample notifications:', error);
    return Response.json({ error: "Failed to create sample notifications" }, { status: 500 });
  }
}
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
