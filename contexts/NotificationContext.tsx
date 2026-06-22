import React, { createContext, useContext, useCallback, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';

export type NotificationType =
  | 'REGISTRATION_CONFIRMED'
  | 'KYC_SUBMITTED'
  | 'KYC_APPROVED'
  | 'KYC_REJECTED'
  | 'GROUP_JOINED'
  | 'CONTRIBUTION_DUE_REMINDER'
  | 'CONTRIBUTION_SUBMITTED'
  | 'CONTRIBUTION_APPROVED'
  | 'CONTRIBUTION_REJECTED'
  | 'CONTRIBUTION_NEEDS_CLARIFICATION'
  | 'DRAW_SCHEDULED'
  | 'WITNESS_INVITATION_SENT'
  | 'COUNTDOWN_STARTED'
  | 'DRAW_WINNER_ANNOUNCED'
  | 'PENALTY_APPLIED'
  | 'EXCEPTION_ESCALATED'
  | 'SLA_BREACH_WARNING';

export type NotificationChannel = 'IN_APP' | 'SMS' | 'EMAIL' | 'PUSH';

export interface AppNotification {
  notification_id: string;
  user_id: string;
  notification_type: NotificationType;
  channel: NotificationChannel;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
  subject: string | null;
  body_rendered: string | null;
  reference_entity_type: string | null;
  reference_entity_id: string | null;
  sent_at: string | null;
  created_at: string;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  sendNotification: (
    userId: string,
    type: NotificationType,
    channels: NotificationChannel[],
    referenceEntityType?: string,
    referenceEntityId?: string
  ) => Promise<void>;
  subscribeToNotifications: () => () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const notificationTemplates: Record<NotificationType, { subject: { am: string; en: string }; body: { am: string; en: string } }> = {
  REGISTRATION_CONFIRMED: {
    subject: { am: 'ምንግጥር በስተኻከል', en: 'Welcome!' },
    body: { am: 'ወደ Lakeview Digital Equb እንኳን በደህና መጡ።', en: 'Welcome to Lakeview Digital Equb!' },
  },
  KYC_SUBMITTED: {
    subject: { am: 'KYC የተላከ', en: 'KYC Submitted' },
    body: { am: 'የKYC ሰነዶዎ ተቀብሏል። በማጣሪያ ሂደት ላይ ነው።', en: 'Your KYC documents have been received and are under review.' },
  },
  KYC_APPROVED: {
    subject: { am: 'KYC ተፈቅዷል', en: 'KYC Approved' },
    body: { am: 'የKYC ማረጋገጫዎ ተፈቅዷል።', en: 'Your KYC verification has been approved.' },
  },
  KYC_REJECTED: {
    subject: { am: 'KYC ተቀባይነት የለውም', en: 'KYC Rejected' },
    body: { am: 'የKYC ሰነዶዎ ተቀባይነት አላገኘም። እባክዎ እንደገና ይሞክሩ።', en: 'Your KYC documents were rejected. Please resubmit.' },
  },
  GROUP_JOINED: {
    subject: { am: 'ወደ ቡድን ተቀላቀሉ', en: 'Group Joined' },
    body: { am: 'ወደ ቡድን በተሳካ ሁኔታ ተቀላቀሉ።', en: 'You have successfully joined the group.' },
  },
  CONTRIBUTION_DUE_REMINDER: {
    subject: { am: 'የመዋጮ ማስታወሻ', en: 'Contribution Reminder' },
    body: { am: 'የዚህ ሳምንት መዋጮ የሚቀረው ቀናት በጣም አልተቀረውም።', en: 'Your weekly contribution is due soon.' },
  },
  CONTRIBUTION_SUBMITTED: {
    subject: { am: 'መዋጮ ተልኳል', en: 'Contribution Submitted' },
    body: { am: 'የክፍያ ተረጋጊያዎ ተልኳል። በማጣሪያ ሂደት ላይ ነው።', en: 'Your payment slip has been submitted for review.' },
  },
  CONTRIBUTION_APPROVED: {
    subject: { am: 'መዋጮ ተፈቅዷል', en: 'Contribution Approved' },
    body: { am: 'የክፍያ ተረጋጊያዎ ተፈቅዷል።', en: 'Your contribution has been approved.' },
  },
  CONTRIBUTION_REJECTED: {
    subject: { am: 'መዋጮ ተቀባይነት የለውም', en: 'Contribution Rejected' },
    body: { am: 'የክፍያ ተረጋጊያዎ ተቀባይነት አላገኘም።', en: 'Your contribution was rejected. Please resubmit.' },
  },
  CONTRIBUTION_NEEDS_CLARIFICATION: {
    subject: { am: 'ግልጽ ማድረጊያ ያስፈልጋል', en: 'Clarification Needed' },
    body: { am: 'እባክዎ የክፍያ ተረጋጊያዎን ያስተካክሉ።', en: 'Please provide clarification on your submission.' },
  },
  DRAW_SCHEDULED: {
    subject: { am: 'ዕጣ ተይዟል', en: 'Draw Scheduled' },
    body: { am: 'የዕጣ ቀን ተይዟል። እባክዎ ይተቀሉ።', en: 'A draw has been scheduled. Please attend.' },
  },
  WITNESS_INVITATION_SENT: {
    subject: { am: 'ምስክር ግብዣ', en: 'Witness Invitation' },
    body: { am: 'ወደ ምስክር ክፍለ ጊዜ ተጋብዘዋል።', en: 'You have been invited to a witness session.' },
  },
  COUNTDOWN_STARTED: {
    subject: { am: 'ቆጠራ ተጀምሯል', en: 'Countdown Started' },
    body: { am: 'የዕጣ ቆጠራ ተጀምሯል። እባክዎ ይተቀሉ።', en: 'Draw countdown has started. Please join now.' },
  },
  DRAW_WINNER_ANNOUNCED: {
    subject: { am: 'የዕጣ አሸናፊ', en: 'Draw Winner' },
    body: { am: 'የዚህ ዕጣ አሸናፊ ተረጋግጧል።', en: 'The draw winner has been announced.' },
  },
  PENALTY_APPLIED: {
    subject: { am: 'ቅጣት ተግብሯል', en: 'Penalty Applied' },
    body: { am: 'የማይክፈል መዋጮ ምክንያት ቅጣት ተግብሯል።', en: 'A penalty has been applied for missed contribution.' },
  },
  EXCEPTION_ESCALATED: {
    subject: { am: 'ጉዳይ ተለቅቋል', en: 'Case Escalated' },
    body: { am: 'እርስዎ ተሳትፈዋል ጉዳይ ለከፍተኛ ባለስልጣን ተለቅቋል።', en: 'A case you are involved in has been escalated.' },
  },
  SLA_BREACH_WARNING: {
    subject: { am: 'SLA ማስጠንቀቂያ', en: 'SLA Warning' },
    body: { am: 'የማጣሪያ ሰዓት እየተጠጋቀ ነው።', en: 'Review SLA deadline is approaching.' },
  },
};

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  const fetchNotifications = useCallback(async (): Promise<void> => {
    if (!user) return;

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error && data) {
      // Notifications loaded
    }
  }, [user]);

  const markAsRead = useCallback(async (notificationId: string) => {
    await supabase
      .from('notifications')
      .update({ status: 'DELIVERED' })
      .eq('notification_id', notificationId);
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!user) return;

    await supabase
      .from('notifications')
      .update({ status: 'DELIVERED' })
      .eq('user_id', user.id)
      .eq('status', 'PENDING');
  }, [user]);

  const sendNotification = useCallback(
    async (
      userId: string,
      type: NotificationType,
      channels: NotificationChannel[],
      referenceEntityType?: string,
      referenceEntityId?: string
    ) => {
      const template = notificationTemplates[type];

      for (const channel of channels) {
        const notification = {
          user_id: userId,
          notification_type: type,
          channel,
          status: 'PENDING',
          subject: template?.subject.en || type,
          body_template_key: type,
          body_rendered: template?.body.en || '',
          reference_entity_type: referenceEntityType || null,
          reference_entity_id: referenceEntityId || null,
        };

        const { error } = await supabase.from('notifications').insert(notification);
        if (error) {
          console.error('Failed to send notification:', error);
        }
      }
    },
    []
  );

  const subscribeToNotifications = useCallback(() => {
    if (!user) return () => {};

    const subscription = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('New notification:', payload.new);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user]);

  const value: NotificationContextType = {
    notifications: [],
    unreadCount: 0,
    loading: false,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    sendNotification,
    subscribeToNotifications,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
