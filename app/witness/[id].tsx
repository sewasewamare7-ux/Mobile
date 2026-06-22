import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft,
  Video,
  Users,
  Clock,
  PlayCircle,
  CheckCircle,
  XCircle,
  Radio,
  Shield,
  Mic,
} from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface WitnessSession {
  session_id: string;
  draw_id: string;
  group_id: string;
  status: string;
  countdown_duration_minutes: number;
  countdown_started_at: string | null;
  countdown_ends_at: string | null;
  stream_started_at: string | null;
  attendance_count: number;
  min_attendance_met: boolean | null;
  recording_url: string | null;
  witness_mode: string;
}

export default function WitnessScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState<WitnessSession | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [isJoined, setIsJoined] = useState(false);
  const [membersJoined, setMembersJoined] = useState(0);
  const [drawStatus, setDrawStatus] = useState('SCHEDULED');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (id) loadSession();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [id]);

  useEffect(() => {
    if (session?.status === 'COUNTDOWN' && countdown > 0) {
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [session?.status, countdown]);

  const loadSession = async () => {
    if (!id || !user) return;
    setIsLoading(true);
    try {
      // Check if witness session exists
      const { data: ws } = await supabase
        .from('witness_sessions')
        .select('*')
        .eq('draw_id', id)
        .single();

      if (ws) {
        setSession(ws as WitnessSession);
        setMembersJoined(ws.attendance_count || 0);
        if (ws.countdown_ends_at) {
          const remaining = Math.max(0, Math.floor((new Date(ws.countdown_ends_at).getTime() - Date.now()) / 1000));
          setCountdown(remaining);
        }

        // Check if user joined
        const { data: invite } = await supabase
          .from('witness_invitations')
          .select('*')
          .eq('session_id', ws.session_id)
          .eq('user_id', user.id)
          .single();
        setIsJoined(!!invite && !!invite.joined_at);
      }

      // Load draw status
      const { data: draw } = await supabase
        .from('draw_sessions')
        .select('status')
        .eq('draw_id', id)
        .single();
      if (draw) setDrawStatus(draw.status);
    } catch (e) {
      console.error('Error loading witness:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!session || !user) return;
    try {
      const { data: invite } = await supabase
        .from('witness_invitations')
        .select('*')
        .eq('session_id', session.session_id)
        .eq('user_id', user.id)
        .single();

      if (invite) {
        await supabase
          .from('witness_invitations')
          .update({ joined_at: new Date().toISOString(), join_method: 'MOBILE' })
          .eq('invitation_id', invite.invitation_id);
      } else {
        await supabase.from('witness_invitations').insert({
          session_id: session.session_id,
          user_id: user.id,
          joined_at: new Date().toISOString(),
          join_method: 'MOBILE',
        });
      }

      // Update attendance count
      await supabase
        .from('witness_sessions')
        .update({ attendance_count: (session.attendance_count || 0) + 1 })
        .eq('session_id', session.session_id);

      setIsJoined(true);
      setMembersJoined((prev) => prev + 1);
      Alert.alert(
        getLanguage() === 'am' ? 'ተቀላቀል' : 'Joined',
        getLanguage() === 'am' ? 'ወደ ምስክር ክፍለ ጊዜ ተቀላቀሉ' : 'You have joined the witness session'
      );
    } catch (e) {
      console.error('Error joining:', e);
    }
  };

  const formatCountdown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getSessionStatusLabel = (status: string) => {
    switch (status) {
      case 'CREATED': return getLanguage() === 'am' ? 'ተፈጠረ' : 'Created';
      case 'INVITATIONS_SENT': return getLanguage() === 'am' ? 'ግብዣ ተልኳል' : 'Invites Sent';
      case 'COUNTDOWN': return getLanguage() === 'am' ? 'ቆጠራ' : 'Countdown';
      case 'LIVE': return getLanguage() === 'am' ? 'ቀጥታ' : 'Live';
      case 'DRAW_EXECUTING': return getLanguage() === 'am' ? 'ዕጣ በሂደት ላይ' : 'Draw Executing';
      case 'DRAW_COMPLETE': return getLanguage() === 'am' ? 'ዕጣ ተጠናቋል' : 'Draw Complete';
      case 'ARCHIVED': return getLanguage() === 'am' ? 'ተቀመጠ' : 'Archived';
      default: return status;
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {getLanguage() === 'am' ? 'የምስክር ክፍለ ጊዜ' : 'Witness Session'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Status Indicator */}
        <View style={styles.statusBar}>
          <View style={[styles.statusDot, { backgroundColor: session?.status === 'LIVE' ? colors.error[500] : colors.primary[600] }]}>
            {session?.status === 'LIVE' && <View style={styles.pulseRing} />}
          </View>
          <Text style={styles.statusText}>{getSessionStatusLabel(session?.status || 'CREATED')}</Text>
        </View>

        {/* Countdown */}
        {session?.status === 'COUNTDOWN' && countdown > 0 && (
          <View style={styles.countdownCard}>
            <Clock size={32} color={colors.warning[600]} />
            <Text style={styles.countdownValue}>{formatCountdown(countdown)}</Text>
            <Text style={styles.countdownLabel}>
              {getLanguage() === 'am' ? 'ዕጣ በቅርብ ጊዜ...' : 'Draw starting soon...'}
            </Text>
          </View>
        )}

        {/* Live Badge */}
        {session?.status === 'LIVE' && (
          <View style={styles.liveBadge}>
            <Radio size={20} color={colors.error[500]} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        )}

        {/* Attendance */}
        <View style={styles.attendanceCard}>
          <View style={styles.attendanceHeader}>
            <Users size={20} color={colors.primary[600]} />
            <Text style={styles.attendanceTitle}>
              {getLanguage() === 'am' ? 'የተሳተፉ አባላት' : 'Attendance'}
            </Text>
          </View>
          <View style={styles.attendanceBar}>
            <View style={[styles.attendanceProgress, { width: `${Math.min((membersJoined / 3) * 100, 100)}%` }]} />
          </View>
          <Text style={styles.attendanceText}>
            {membersJoined} {getLanguage() === 'am' ? 'ተሳትፈዋል' : 'joined'} (min 3)
          </Text>
          {session?.min_attendance_met && (
            <View style={styles.minMetBadge}>
              <CheckCircle size={14} color={colors.success[600]} />
              <Text style={styles.minMetText}>
                {getLanguage() === 'am' ? 'ዝቅተኛው ብዛት ተሟልቷል' : 'Minimum attendance met'}
              </Text>
            </View>
          )}
        </View>

        {/* Join Button */}
        {!isJoined && (drawStatus === 'WITNESS_OPEN' || drawStatus === 'IN_PROGRESS' || session?.status === 'COUNTDOWN' || session?.status === 'LIVE') && (
          <TouchableOpacity style={styles.joinButton} onPress={handleJoin}>
            <Video size={20} color={colors.neutral[0]} />
            <Text style={styles.joinButtonText}>
              {getLanguage() === 'am' ? 'ምስክር ተቀላቀል' : 'Join Witness'}
            </Text>
          </TouchableOpacity>
        )}

        {isJoined && (
          <View style={styles.joinedBadge}>
            <CheckCircle size={20} color={colors.success[600]} />
            <Text style={styles.joinedText}>
              {getLanguage() === 'am' ? 'ተቀላቀለዋል' : 'You have joined'}
            </Text>
          </View>
        )}

        {/* Session Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            {getLanguage() === 'am' ? 'የክፍለ ጊዜ መረጃ' : 'Session Info'}
          </Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'ሁኔታ' : 'Status'}</Text>
            <Text style={styles.infoValue}>{getSessionStatusLabel(session?.status || 'CREATED')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'ዘዴ' : 'Mode'}</Text>
            <Text style={styles.infoValue}>{session?.witness_mode || 'ALL_MEMBERS'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'ቆጠራ ሰዓት' : 'Countdown'}</Text>
            <Text style={styles.infoValue}>{session?.countdown_duration_minutes || 10} min</Text>
          </View>
          {session?.recording_url && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'የመዝገብ URL' : 'Recording'}</Text>
              <Text style={[styles.infoValue, { color: colors.primary[600] }]}>Available</Text>
            </View>
          )}
        </View>

        {/* Rules */}
        <View style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>
            {getLanguage() === 'am' ? 'የምስክር መመሪያዎች' : 'Witness Rules'}
          </Text>
          {[
            getLanguage() === 'am' ? '1. ምስክር ክፍለ ጊዜውን በአክብሮት ይቀላቀሉ' : '1. Join the witness session with respect',
            getLanguage() === 'am' ? '2. የሌላ አባል መረጃ አያጋሩ' : '2. Do not share other member details',
            getLanguage() === 'am' ? '3. ዕጣው በዝርዝር እና በግልጽ መስራት አለበት' : '3. The draw must be fully transparent',
            getLanguage() === 'am' ? '4. ዝቅተኛ የሆነ ሰዓት የማይጠፋበት' : '4. Minimum attendance must be met',
          ].map((rule, i) => (
            <Text key={i} style={styles.ruleText}>{rule}</Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[50],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.neutral[50],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[6],
    paddingBottom: spacing[4],
    backgroundColor: colors.primary[600],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.neutral[0],
  },
  headerRight: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  pulseRing: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.error[500],
    opacity: 0.5,
  },
  statusText: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[700],
  },
  countdownCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[6],
    alignItems: 'center',
    marginBottom: spacing[4],
    ...shadows.md,
  },
  countdownValue: {
    fontSize: typography.fontSize['4xl'],
    fontWeight: '800',
    color: colors.warning[600],
    marginVertical: spacing[2],
    fontVariant: ['tabular-nums'],
  },
  countdownLabel: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[500],
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error[50],
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    marginBottom: spacing[4],
    gap: spacing[2],
  },
  liveText: {
    fontSize: typography.fontSize['xl'],
    fontWeight: '800',
    color: colors.error[600],
    letterSpacing: 2,
  },
  attendanceCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
    ...shadows.sm,
  },
  attendanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  attendanceTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  attendanceBar: {
    height: 8,
    backgroundColor: colors.neutral[200],
    borderRadius: 4,
    marginBottom: spacing[2],
    overflow: 'hidden',
  },
  attendanceProgress: {
    height: '100%',
    backgroundColor: colors.primary[600],
    borderRadius: 4,
  },
  attendanceText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginBottom: spacing[2],
  },
  minMetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    backgroundColor: colors.success[50],
    padding: spacing[2],
    borderRadius: borderRadius.md,
  },
  minMetText: {
    fontSize: typography.fontSize.sm,
    color: colors.success[700],
    fontWeight: '500',
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary[600],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
    marginBottom: spacing[4],
    ...shadows.md,
  },
  joinButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[0],
  },
  joinedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.success[50],
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
    marginBottom: spacing[4],
    borderWidth: 1,
    borderColor: colors.success[200],
  },
  joinedText: {
    fontSize: typography.fontSize.base,
    color: colors.success[700],
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
    ...shadows.sm,
  },
  infoTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  infoLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  infoValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  rulesCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
    ...shadows.sm,
  },
  rulesTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  ruleText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    marginBottom: spacing[2],
    lineHeight: 20,
  },
});
