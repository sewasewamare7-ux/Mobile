import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { DS } from '@/lib/theme';
import { t, getLanguage, formatCurrency, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Users,
  Wallet,
  Trophy,
  Bell,
  ChevronRight,
  Clock,
  ArrowUpRight,
} from 'lucide-react-native';

interface Summary {
  total_contributions: number;
  active_groups: number;
  pending_submissions: number;
  upcoming_draws: number;
}

interface UpcomingDraw {
  draw_id: string;
  group_name: string;
  scheduled_at: string;
  pool_amount: number;
}

interface RecentActivity {
  type: 'contribution' | 'draw' | 'group';
  title: string;
  subtitle: string;
  timestamp: string;
  status: string;
}

export default function HomeScreen() {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<Summary>({
    total_contributions: 0,
    active_groups: 0,
    pending_submissions: 0,
    upcoming_draws: 0,
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [upcomingDraws, setUpcomingDraws] = useState<UpcomingDraw[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const isAm = getLanguage() === 'am';

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const { data: memberships } = await supabase
        .from('group_memberships')
        .select('group_id')
        .eq('user_id', user.id)
        .eq('status', 'ACTIVE');

      const activeGroups = memberships?.length || 0;

      const { count: pendingSubmissions } = await supabase
        .from('contribution_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .in('status', ['SUBMITTED', 'UNDER_REVIEW']);

      const { data: contributions } = await supabase
        .from('contribution_submissions')
        .select('contribution_amount_etb')
        .eq('user_id', user.id)
        .eq('status', 'APPROVED');

      const totalContributions = contributions?.reduce(
        (sum, c) => sum + (c.contribution_amount_etb || 0),
        0
      ) || 0;

      const { data: draws } = await supabase
        .from('draw_sessions')
        .select(`draw_id, scheduled_at, total_pool_etb, groups (group_name)`)
        .eq('status', 'SCHEDULED')
        .gte('scheduled_at', new Date().toISOString())
        .in('group_id', (memberships || []).map((m) => m.group_id))
        .order('scheduled_at', { ascending: true })
        .limit(3);

      setSummary({
        total_contributions: totalContributions,
        active_groups: activeGroups,
        pending_submissions: pendingSubmissions || 0,
        upcoming_draws: draws?.length || 0,
      });

      setUpcomingDraws(
        (draws || []).map((d: any) => ({
          draw_id: d.draw_id,
          group_name: d.groups?.group_name || '',
          scheduled_at: d.scheduled_at,
          pool_amount: d.total_pool_etb || 0,
        }))
      );

      const { count: unread } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('status', 'PENDING');

      setUnreadNotifications(unread || 0);

      const { data: recentContributions } = await supabase
        .from('contribution_submissions')
        .select('*')
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false })
        .limit(5);

      const activities: RecentActivity[] = (recentContributions || []).map((c) => ({
        type: 'contribution' as const,
        title: `${formatCurrency(c.contribution_amount_etb)}`,
        subtitle: c.status,
        timestamp: c.submitted_at,
        status: c.status,
      }));
      setRecentActivities(activities);
    } catch (error) {
      console.error('Error loading home data:', error);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const getStatusColor = (status: string) => {
    if (status === 'APPROVED') return DS.primary;
    if (status === 'REJECTED') return DS.red;
    if (['SUBMITTED', 'UNDER_REVIEW'].includes(status)) return DS.gold;
    return DS.ink400;
  };

  const firstName = user?.full_name?.split(' ')[0] || 'Member';

  return (
    <View style={S.root}>
      {/* Header */}
      <View style={S.header}>
        <View style={S.headerTop}>
          <View>
            <Text style={S.greeting}>{isAm ? 'ሰላም,' : 'Hello,'}</Text>
            <Text style={S.userName}>{firstName}</Text>
          </View>
          <TouchableOpacity
            style={S.bellBtn}
            onPress={() => router.push('/settings/notifications')}
          >
            <Bell size={20} color={DS.navy} strokeWidth={2} />
            {unreadNotifications > 0 && (
              <View style={S.badge}>
                <Text style={S.badgeText}>
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={S.scroll}
        contentContainerStyle={S.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={DS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero balance card */}
        <View style={S.heroCard}>
          <View style={S.heroCardInner}>
            <Text style={S.heroLabel}>{isAm ? 'ጠቅላላ መዋጮ' : 'Total Contributed'}</Text>
            <Text style={S.heroAmount}>{formatCurrency(summary.total_contributions)}</Text>
            <View style={S.heroStats}>
              <View style={S.heroStat}>
                <Users size={14} color="rgba(255,255,255,0.7)" strokeWidth={2} />
                <Text style={S.heroStatText}>
                  {summary.active_groups} {isAm ? 'ቡድኖች' : 'groups'}
                </Text>
              </View>
              <View style={S.heroStatDivider} />
              <View style={S.heroStat}>
                <Clock size={14} color="rgba(255,255,255,0.7)" strokeWidth={2} />
                <Text style={S.heroStatText}>
                  {summary.pending_submissions} {isAm ? 'በመጠባበቅ' : 'pending'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>{isAm ? 'ፈጣን ድርጊቶች' : 'Quick Actions'}</Text>
          <View style={S.qaGrid}>
            <TouchableOpacity
              style={S.qaCard}
              onPress={() => router.push('/contributions/submit')}
              activeOpacity={0.78}
            >
              <View style={[S.qaIcon, { backgroundColor: DS.primary100 }]}>
                <Wallet size={22} color={DS.primary} strokeWidth={2} />
              </View>
              <Text style={S.qaLabel}>{isAm ? 'መዋጮ\nአስገባ' : 'Submit\nPayment'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={S.qaCard}
              onPress={() => router.push('/groups/join-list')}
              activeOpacity={0.78}
            >
              <View style={[S.qaIcon, { backgroundColor: '#EEF2FF' }]}>
                <Users size={22} color="#4F6EF6" strokeWidth={2} />
              </View>
              <Text style={S.qaLabel}>{isAm ? 'ቡድን\nተቀላቀል' : 'Join\nGroup'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={S.qaCard}
              onPress={() => router.push('/(tabs)/draws')}
              activeOpacity={0.78}
            >
              <View style={[S.qaIcon, { backgroundColor: DS.gold100 }]}>
                <Trophy size={22} color={DS.goldDark} strokeWidth={2} />
              </View>
              <Text style={S.qaLabel}>{isAm ? 'ዕጣ\nተመልከት' : 'View\nDraws'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Upcoming Draws */}
        {upcomingDraws.length > 0 && (
          <View style={S.section}>
            <View style={S.sectionHead}>
              <Text style={S.sectionTitle}>{isAm ? 'መጪ ዕጣ' : 'Upcoming Draws'}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/draws')}>
                <Text style={S.seeAll}>{isAm ? 'ሁሉንም' : 'See all'}</Text>
              </TouchableOpacity>
            </View>
            {upcomingDraws.map((draw) => (
              <TouchableOpacity
                key={draw.draw_id}
                style={S.drawCard}
                onPress={() => router.push(`/draws/${draw.draw_id}`)}
                activeOpacity={0.78}
              >
                <View style={S.drawIconWrap}>
                  <Trophy size={18} color={DS.goldDark} strokeWidth={2} />
                </View>
                <View style={S.drawInfo}>
                  <Text style={S.drawGroup}>{draw.group_name}</Text>
                  <Text style={S.drawDate}>{formatDateTime(draw.scheduled_at)}</Text>
                </View>
                <View style={S.drawRight}>
                  <Text style={S.drawPoolLabel}>{isAm ? 'መጠን' : 'Pool'}</Text>
                  <Text style={S.drawPool}>{formatCurrency(draw.pool_amount)}</Text>
                </View>
                <ChevronRight size={16} color={DS.ink300} strokeWidth={2} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent Activity */}
        {recentActivities.length > 0 && (
          <View style={S.section}>
            <View style={S.sectionHead}>
              <Text style={S.sectionTitle}>{isAm ? 'የቅርብ ጊዜ' : 'Recent Activity'}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/contributions')}>
                <Text style={S.seeAll}>{isAm ? 'ሁሉንም' : 'See all'}</Text>
              </TouchableOpacity>
            </View>
            {recentActivities.map((a, i) => (
              <View key={i} style={[S.activityRow, i > 0 && S.activityBorder]}>
                <View style={[S.activityDot, { backgroundColor: getStatusColor(a.status) + '22' }]}>
                  <ArrowUpRight size={14} color={getStatusColor(a.status)} strokeWidth={2.5} />
                </View>
                <View style={S.activityBody}>
                  <Text style={S.activityTitle}>{a.title}</Text>
                  <Text style={S.activitySub}>{a.subtitle}</Text>
                </View>
                <Text style={S.activityTime}>{formatDateTime(a.timestamp)}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: DS.bgApp },

  // Header
  header: {
    backgroundColor: DS.navy,
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { fontSize: 13, color: 'rgba(255,255,255,0.55)', fontWeight: '600', marginBottom: 2 },
  userName: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: DS.red,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: DS.navy,
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '800' },

  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 16 },

  // Hero balance card
  heroCard: {
    backgroundColor: DS.navy,
    marginHorizontal: 0,
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  heroCardInner: {
    backgroundColor: DS.primary,
    borderRadius: 20,
    padding: 22,
    shadowColor: DS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 8,
  },
  heroLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  heroAmount: { fontSize: 34, fontWeight: '800', color: '#fff', letterSpacing: -1, marginTop: 4, marginBottom: 16 },
  heroStats: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroStat: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  heroStatText: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  heroStatDivider: { width: 1, height: 14, backgroundColor: 'rgba(255,255,255,0.25)' },

  // Sections
  section: { marginTop: 24, paddingHorizontal: 16 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: DS.ink900, letterSpacing: -0.3 },
  seeAll: { fontSize: 13, fontWeight: '700', color: DS.primary },

  // Quick actions
  qaGrid: { flexDirection: 'row', gap: 10 },
  qaCard: {
    flex: 1,
    backgroundColor: DS.bgCard,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: DS.line,
    shadowColor: DS.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  qaIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  qaLabel: { fontSize: 12, fontWeight: '700', color: DS.ink700, textAlign: 'center', lineHeight: 16 },

  // Draw cards
  drawCard: {
    backgroundColor: DS.bgCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: DS.line,
    shadowColor: DS.navy,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  drawIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: DS.gold100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawInfo: { flex: 1 },
  drawGroup: { fontSize: 14, fontWeight: '700', color: DS.ink900 },
  drawDate: { fontSize: 12, color: DS.ink400, marginTop: 2 },
  drawRight: { alignItems: 'flex-end', marginRight: 4 },
  drawPoolLabel: { fontSize: 11, color: DS.ink400, fontWeight: '600' },
  drawPool: { fontSize: 14, fontWeight: '700', color: DS.primary },

  // Activity
  activityRow: {
    backgroundColor: DS.bgCard,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  activityBorder: { borderTopWidth: 1, borderTopColor: DS.line },
  activityDot: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityBody: { flex: 1 },
  activityTitle: { fontSize: 14, fontWeight: '700', color: DS.ink900 },
  activitySub: { fontSize: 12, color: DS.ink500, marginTop: 2 },
  activityTime: { fontSize: 11, color: DS.ink400, fontWeight: '600' },
});
