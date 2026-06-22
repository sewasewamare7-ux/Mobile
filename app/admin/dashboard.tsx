import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Wallet,
  Users,
  Clock,
  Trophy,
  AlertTriangle,
  FileText,
  CheckCircle,
  XCircle,
  TrendingUp,
  Calendar,
  ChevronRight,
  Shield,
  Building,
} from 'lucide-react-native';

interface DashboardStats {
  totalContributions: number;
  pendingReviews: number;
  activeGroups: number;
  upcomingDraws: number;
  totalMembers: number;
  todaySubmissions: number;
  approvedToday: number;
  rejectedToday: number;
}

interface RecentVerification {
  submission_id: string;
  user_full_name: string;
  group_name: string;
  contribution_amount_etb: number;
  submitted_at: string;
  status: string;
  hours_pending: number;
}

export default function AdminDashboardScreen() {
  const { user, userRoles } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalContributions: 0,
    pendingReviews: 0,
    activeGroups: 0,
    upcomingDraws: 0,
    totalMembers: 0,
    todaySubmissions: 0,
    approvedToday: 0,
    rejectedToday: 0,
  });
  const [recentVerifications, setRecentVerifications] = useState<RecentVerification[]>([]);
  const [slaBreaches, setSlaBreaches] = useState<RecentVerification[]>([]);

  const canReviewContributions = userRoles.some(
    (r) => r.role_level <= 6 && r.role_name !== 'AUDITOR'
  );

  const loadDashboardData = useCallback(async () => {
    if (!user) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      // Fetch pending reviews count
      const { count: pendingReviews } = await supabase
        .from('contribution_submissions')
        .select('*', { count: 'exact', head: true })
        .in('status', ['SUBMITTED', 'UNDER_REVIEW']);

      // Fetch active groups count
      const { count: activeGroups } = await supabase
        .from('groups')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'ACTIVE');

      // Fetch total members
      const { count: totalMembers } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      // Fetch upcoming draws count
      const { count: upcomingDraws } = await supabase
        .from('draw_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'SCHEDULED')
        .gte('scheduled_at', new Date().toISOString());

      // Fetch total contributions (approved)
      const { data: contributions } = await supabase
        .from('contribution_submissions')
        .select('contribution_amount_etb')
        .eq('status', 'APPROVED');

      const totalContributions = contributions?.reduce(
        (sum, c) => sum + (c.contribution_amount_etb || 0),
        0
      ) || 0;

      // Fetch today's stats
      const { count: todaySubmissions } = await supabase
        .from('contribution_submissions')
        .select('*', { count: 'exact', head: true })
        .gte('submitted_at', todayStart.toISOString());

      const { count: approvedToday } = await supabase
        .from('contribution_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'APPROVED')
        .gte('approved_at', todayStart.toISOString());

      const { count: rejectedToday } = await supabase
        .from('contribution_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'REJECTED')
        .gte('reviewed_at', todayStart.toISOString());

      setStats({
        totalContributions,
        pendingReviews: pendingReviews || 0,
        activeGroups: activeGroups || 0,
        upcomingDraws: upcomingDraws || 0,
        totalMembers: totalMembers || 0,
        todaySubmissions: todaySubmissions || 0,
        approvedToday: approvedToday || 0,
        rejectedToday: rejectedToday || 0,
      });

      // Fetch recent pending verifications
      const { data: recent } = await supabase
        .from('contribution_submissions')
        .select(`
          submission_id,
          contribution_amount_etb,
          submitted_at,
          status,
          users (full_name),
          groups (group_name)
        `)
        .in('status', ['SUBMITTED', 'UNDER_REVIEW'])
        .order('submitted_at', { ascending: true })
        .limit(5);

      if (recent) {
        const recentWithHours = recent.map((r: any) => ({
          submission_id: r.submission_id,
          user_full_name: r.users?.full_name || 'Unknown',
          group_name: r.groups?.group_name || 'Unknown',
          contribution_amount_etb: r.contribution_amount_etb,
          submitted_at: r.submitted_at,
          status: r.status,
          hours_pending: Math.floor(
            (Date.now() - new Date(r.submitted_at).getTime()) / (1000 * 60 * 60)
          ),
        }));
        setRecentVerifications(recentWithHours);

        // Identify SLA breaches (over 24 hours)
        const breaches = recentWithHours.filter((r) => r.hours_pending > 24);
        setSlaBreaches(breaches);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  }, [loadDashboardData]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{t('admin_dashboard')}</Text>
          <Text style={styles.headerSubtitle}>
            {getLanguage() === 'am' ? 'የስርዓት አጠቃላይ እይታ' : 'System Overview'}
          </Text>
        </View>
        <View style={styles.adminBadge}>
          <Shield size={16} color={colors.neutral[0]} />
          <Text style={styles.adminBadgeText}>
            {userRoles[0]?.role_name || 'Admin'}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* SLA Alert */}
        {slaBreaches.length > 0 && (
          <TouchableOpacity
            style={styles.slaAlert}
            onPress={() => router.push('/admin/verifications')}
          >
            <AlertTriangle size={24} color={colors.error[600]} />
            <View style={styles.slaAlertContent}>
              <Text style={styles.slaAlertTitle}>
                {getLanguage() === 'am' ? 'SLA ማስጠንቀቂያ' : 'SLA Breach Alert'}
              </Text>
              <Text style={styles.slaAlertText}>
                {getLanguage() === 'am'
                  ? `${slaBreaches.length} ያልተገመገሙ ክፍያዎች 24 ሰዓት አልፈዋል`
                  : `${slaBreaches.length} submissions over 24 hours pending`}
              </Text>
            </View>
            <ChevronRight size={20} color={colors.error[600]} />
          </TouchableOpacity>
        )}

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={[styles.statCard, styles.statCardPrimary]}
            onPress={() => router.push('/admin/verifications')}
          >
            <Clock size={24} color={colors.neutral[0]} />
            <Text style={styles.statValue}>{stats.pendingReviews}</Text>
            <Text style={styles.statLabel}>
              {getLanguage() === 'am' ? 'በመጠባበቅ ላይ' : 'Pending Reviews'}
            </Text>
          </TouchableOpacity>

          <View style={styles.statCard}>
            <Trophy size={20} color={colors.accent[600]} />
            <Text style={[styles.statValue, styles.statValueDark]}>{stats.upcomingDraws}</Text>
            <Text style={[styles.statLabel, styles.statLabelDark]}>
              {getLanguage() === 'am' ? 'የሚመጡ ዕጣዎች' : 'Upcoming Draws'}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Users size={20} color={colors.secondary[600]} />
            <Text style={[styles.statValue, styles.statValueDark]}>{stats.activeGroups}</Text>
            <Text style={[styles.statLabel, styles.statLabelDark]}>
              {getLanguage() === 'am' ? 'ንቁ ቡድኖች' : 'Active Groups'}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Wallet size={20} color={colors.primary[600]} />
            <Text style={[styles.statValue, styles.statValueDark]}>
              {formatCurrency(stats.totalContributions).replace('ETB ', '')}
            </Text>
            <Text style={[styles.statLabel, styles.statLabelDark]}>
              {getLanguage() === 'am' ? 'ጠቅላላ መዋጮ' : 'Total Contributed'}
            </Text>
          </View>
        </View>

        {/* Today's Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'የዛሬ እንቅስቃሴ' : "Today's Activity"}
          </Text>
          <View style={styles.activityRow}>
            <View style={styles.activityItem}>
              <FileText size={20} color={colors.neutral[600]} />
              <Text style={styles.activityValue}>{stats.todaySubmissions}</Text>
              <Text style={styles.activityLabel}>
                {getLanguage() === 'am' ? 'አዳዲስ' : 'New'}
              </Text>
            </View>
            <View style={styles.activityItem}>
              <CheckCircle size={20} color={colors.success[600]} />
              <Text style={styles.activityValue}>{stats.approvedToday}</Text>
              <Text style={styles.activityLabel}>
                {getLanguage() === 'am' ? 'ተፈቅዶታል' : 'Approved'}
              </Text>
            </View>
            <View style={styles.activityItem}>
              <XCircle size={20} color={colors.error[600]} />
              <Text style={styles.activityValue}>{stats.rejectedToday}</Text>
              <Text style={styles.activityLabel}>
                {getLanguage() === 'am' ? 'ተቀባይነት የለውም' : 'Rejected'}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'ፈጣን ድርጊቶች' : 'Quick Actions'}
          </Text>

          <View style={styles.quickActions}>
            {canReviewContributions && (
              <TouchableOpacity
                style={styles.quickActionCard}
                onPress={() => router.push('/admin/verifications')}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: colors.warning[100] }]}>
                  <Clock size={24} color={colors.warning[600]} />
                  {stats.pendingReviews > 0 && (
                    <View style={styles.quickActionBadge}>
                      <Text style={styles.quickActionBadgeText}>{stats.pendingReviews}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.quickActionLabel}>
                  {getLanguage() === 'am' ? 'ማጣሪያ ዝርዝር' : 'Verification Queue'}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/admin/groups')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.primary[100] }]}>
                <Users size={24} color={colors.primary[600]} />
              </View>
              <Text style={styles.quickActionLabel}>
                {getLanguage() === 'am' ? 'ቡድኖችን ያስተዳድሩ' : 'Manage Groups'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/admin/draws')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.accent[100] }]}>
                <Trophy size={24} color={colors.accent[600]} />
              </View>
              <Text style={styles.quickActionLabel}>
                {getLanguage() === 'am' ? 'ዕጣዎችን ያስተዳድሩ' : 'Manage Draws'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/admin/reports')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.secondary[100] }]}>
                <TrendingUp size={24} color={colors.secondary[600]} />
              </View>
              <Text style={styles.quickActionLabel}>
                {getLanguage() === 'am' ? 'ሪፖርቶች' : 'Reports'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/admin/rules')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.neutral[200] }]}>
                <FileText size={24} color={colors.neutral[700]} />
              </View>
              <Text style={styles.quickActionLabel}>
                {getLanguage() === 'am' ? 'ህጎች' : 'Rules'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionCard}
              onPress={() => router.push('/admin/audit')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: colors.neutral[200] }]}>
                <Shield size={24} color={colors.neutral[700]} />
              </View>
              <Text style={styles.quickActionLabel}>
                {getLanguage() === 'am' ? 'የኦዲት ምዝግብ' : 'Audit Log'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Pending Verifications */}
        {recentVerifications.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {getLanguage() === 'am' ? 'የቅርብ ጊዜ ማጣሪያዎች' : 'Recent Pending'}
              </Text>
              <TouchableOpacity onPress={() => router.push('/admin/verifications')}>
                <Text style={styles.seeAllText}>
                  {getLanguage() === 'am' ? 'ሁሉንም ተመልከት' : 'See all'}
                </Text>
              </TouchableOpacity>
            </View>

            {recentVerifications.map((item) => (
              <TouchableOpacity
                key={item.submission_id}
                style={[
                  styles.verificationItem,
                  item.hours_pending > 24 && styles.verificationItemUrgent,
                ]}
                onPress={() => router.push(`/admin/verifications/${item.submission_id}`)}
              >
                <View style={styles.verificationInfo}>
                  <Text style={styles.verificationName}>{item.user_full_name}</Text>
                  <Text style={styles.verificationGroup}>{item.group_name}</Text>
                  <Text style={styles.verificationAmount}>
                    {formatCurrency(item.contribution_amount_etb)}
                  </Text>
                </View>
                <View style={styles.verificationMeta}>
                  <View
                    style={[
                      styles.hoursBadge,
                      item.hours_pending > 24 && styles.hoursBadgeUrgent,
                    ]}
                  >
                    <Text style={styles.hoursText}>
                      {item.hours_pending}h {getLanguage() === 'am' ? 'ዝርዝር' : 'ago'}
                    </Text>
                  </View>
                  <ChevronRight size={20} color={colors.neutral[400]} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[50],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[6],
    paddingBottom: spacing[4],
    backgroundColor: colors.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    color: colors.neutral[900],
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[1],
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[600],
    paddingVertical: spacing[1.5],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.full,
    gap: spacing[1],
  },
  adminBadgeText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[8],
  },
  slaAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error[50],
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.error[200],
    marginBottom: spacing[4],
    gap: spacing[3],
  },
  slaAlertContent: {
    flex: 1,
  },
  slaAlertTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.error[700],
  },
  slaAlertText: {
    fontSize: typography.fontSize.sm,
    color: colors.error[600],
    marginTop: spacing[1],
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing[1.5],
    marginBottom: spacing[4],
  },
  statCard: {
    width: '48%',
    marginHorizontal: '1%',
    marginBottom: spacing[3],
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    ...shadows.sm,
  },
  statCardPrimary: {
    width: '98%',
    marginHorizontal: '1%',
    backgroundColor: colors.primary[600],
  },
  statValue: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: '700',
    color: colors.neutral[0],
    marginTop: spacing[2],
  },
  statValueDark: {
    color: colors.neutral[900],
  },
  statLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[200],
    marginTop: spacing[1],
  },
  statLabelDark: {
    color: colors.neutral[500],
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  seeAllText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    fontWeight: '500',
  },
  activityRow: {
    flexDirection: 'row',
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    gap: spacing[4],
    ...shadows.sm,
  },
  activityItem: {
    flex: 1,
    alignItems: 'center',
  },
  activityValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    color: colors.neutral[900],
    marginTop: spacing[1],
  },
  activityLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[0.5],
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing[1.5],
  },
  quickActionCard: {
    width: '31%',
    marginHorizontal: '1%',
    marginBottom: spacing[3],
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[3],
    alignItems: 'center',
    ...shadows.sm,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  quickActionLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[700],
    textAlign: 'center',
  },
  quickActionBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.error[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionBadgeText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.xs,
    fontWeight: '700',
  },
  verificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0],
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    marginBottom: spacing[2],
    ...shadows.sm,
  },
  verificationItemUrgent: {
    borderLeftWidth: 4,
    borderLeftColor: colors.error[500],
  },
  verificationInfo: {
    flex: 1,
  },
  verificationName: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  verificationGroup: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[0.5],
  },
  verificationAmount: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    fontWeight: '500',
    marginTop: spacing[1],
  },
  verificationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  hoursBadge: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    backgroundColor: colors.neutral[100],
    borderRadius: borderRadius.sm,
  },
  hoursBadgeUrgent: {
    backgroundColor: colors.error[100],
  },
  hoursText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[600],
    fontWeight: '500',
  },
});
