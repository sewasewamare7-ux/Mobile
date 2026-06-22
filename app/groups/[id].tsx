import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency, formatDate } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft,
  Users,
  Wallet,
  Calendar,
  Clock,
  Trophy,
  CheckCircle,
  AlertCircle,
  Shield,
  MapPin,
} from 'lucide-react-native';

interface GroupDetail {
  group_id: string;
  group_name: string;
  group_type: 'WEEKLY' | 'MONTHLY';
  contribution_amount_etb: number;
  member_capacity: number;
  draw_day_of_week: number | null;
  draw_day_of_month: number | null;
  draw_time_eat: string;
  co_guarantor_required: boolean;
  co_guarantor_min_count: number;
  seleme_enabled: boolean;
  dagna_enabled: boolean;
  status: string;
  created_at: string;
}

interface Member {
  membership_id: string;
  user_id: string;
  full_name: string;
  phone_number: string;
  status: string;
  has_received_draw: boolean;
  draw_sequence: number | null;
  kyc_level: number;
}

interface Cycle {
  cycle_id: string;
  cycle_number: number;
  status: string;
  cycle_start_date: string;
  contribution_due_at: string;
  draw_scheduled_at: string | null;
  total_pool_etb: number | null;
}

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [myMembership, setMyMembership] = useState<any>(null);

  useEffect(() => {
    if (id) loadGroup();
  }, [id]);

  const loadGroup = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const { data: groupData } = await supabase
        .from('groups')
        .select('*')
        .eq('group_id', id)
        .single();
      if (groupData) setGroup(groupData as GroupDetail);

      const { data: membersData } = await supabase
        .from('group_memberships')
        .select(`
          membership_id,
          user_id,
          status,
          has_received_draw,
          draw_sequence,
          users (full_name, phone_number, kyc_level)
        `)
        .eq('group_id', id)
        .eq('status', 'ACTIVE');

      if (membersData) {
        setMembers(membersData.map((m: any) => ({
          membership_id: m.membership_id,
          user_id: m.user_id,
          full_name: m.users?.full_name || 'Unknown',
          phone_number: m.users?.phone_number || '',
          status: m.status,
          has_received_draw: m.has_received_draw,
          draw_sequence: m.draw_sequence,
          kyc_level: m.users?.kyc_level || 0,
        })));
      }

      const { data: cyclesData } = await supabase
        .from('cycles')
        .select('*')
        .eq('group_id', id)
        .order('cycle_number', { ascending: false })
        .limit(5);
      if (cyclesData) setCycles(cyclesData as Cycle[]);

      if (user) {
        const { data: mem } = await supabase
          .from('group_memberships')
          .select('*')
          .eq('group_id', id)
          .eq('user_id', user.id)
          .single();
        setMyMembership(mem);
      }
    } catch (e) {
      console.error('Error loading group:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const getDayName = (dayOfWeek: number) => {
    const days = getLanguage() === 'am'
      ? ['ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ', 'እሑድ']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days[dayOfWeek] || '';
  };

  if (isLoading || !group) {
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
        <Text style={styles.headerTitle}>{group.group_name}</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Group Info Card */}
        <View style={styles.groupCard}>
          <View style={styles.groupHeader}>
            <View style={styles.typeBadge}>
              <Text style={styles.typeText}>
                {group.group_type === 'WEEKLY' ? t('weekly_pool') : t('monthly_pool')}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: group.status === 'ACTIVE' ? colors.success[100] : colors.warning[100] }]}>
              <Text style={[styles.statusText, { color: group.status === 'ACTIVE' ? colors.success[700] : colors.warning[700] }]}>
                {group.status}
              </Text>
            </View>
          </View>

          <View style={styles.amountRow}>
            <Wallet size={24} color={colors.primary[600]} />
            <Text style={styles.amountValue}>{formatCurrency(group.contribution_amount_etb)}</Text>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Calendar size={18} color={colors.accent[600]} />
              <Text style={styles.detailText}>
                {group.group_type === 'WEEKLY'
                  ? getDayName(group.draw_day_of_week || 0)
                  : `${group.draw_day_of_month || 1}`}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Clock size={18} color={colors.secondary[600]} />
              <Text style={styles.detailText}>{group.draw_time_eat}</Text>
            </View>
            <View style={styles.detailItem}>
              <Users size={18} color={colors.neutral[500]} />
              <Text style={styles.detailText}>
                {members.length} / {group.member_capacity}
              </Text>
            </View>
          </View>

          {group.co_guarantor_required && (
            <View style={styles.infoBanner}>
              <Shield size={16} color={colors.primary[600]} />
              <Text style={styles.infoBannerText}>
                {getLanguage() === 'am'
                  ? `Co-guarantor required: ${group.co_guarantor_min_count}`
                  : `Co-guarantor required: ${group.co_guarantor_min_count}`}
              </Text>
            </View>
          )}
        </View>

        {/* Members */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'አባላት' : 'Members'}
          </Text>
          {members.map((member) => (
            <View key={member.membership_id} style={styles.memberRow}>
              <View style={styles.memberAvatar}>
                <Text style={styles.memberAvatarText}>{member.full_name.charAt(0)}</Text>
              </View>
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.full_name}</Text>
                <Text style={styles.memberPhone}>{member.phone_number}</Text>
              </View>
              <View style={styles.memberBadges}>
                {member.has_received_draw && (
                  <View style={styles.memberBadge}>
                    <CheckCircle size={12} color={colors.success[600]} />
                  </View>
                )}
                <View style={[styles.kycBadge, { backgroundColor: member.kyc_level >= 2 ? colors.success[100] : colors.warning[100] }]}>
                  <Text style={[styles.kycText, { color: member.kyc_level >= 2 ? colors.success[700] : colors.warning[700] }]}>
                    KYC {member.kyc_level}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Cycles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'ዑደቶች' : 'Cycles'}
          </Text>
          {cycles.map((cycle) => (
            <TouchableOpacity key={cycle.cycle_id} style={styles.cycleCard}>
              <View style={styles.cycleHeader}>
                <Text style={styles.cycleNumber}>
                  {getLanguage() === 'am' ? 'ዑደት' : 'Cycle'} {cycle.cycle_number}
                </Text>
                <View style={[styles.cycleStatus, { backgroundColor: cycle.status === 'ACTIVE' ? colors.success[100] : colors.neutral[100] }]}>
                  <Text style={[styles.cycleStatusText, { color: cycle.status === 'ACTIVE' ? colors.success[700] : colors.neutral[700] }]}>
                    {cycle.status}
                  </Text>
                </View>
              </View>
              <View style={styles.cycleDetails}>
                <Text style={styles.cycleDue}>
                  {getLanguage() === 'am' ? 'የመጨረሻ ቀን' : 'Due'}: {formatDate(cycle.contribution_due_at)}
                </Text>
                {cycle.total_pool_etb && (
                  <Text style={styles.cyclePool}>
                    {getLanguage() === 'am' ? 'ጠቅላላ' : 'Pool'}: {formatCurrency(cycle.total_pool_etb)}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        {myMembership && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/contributions/submit')}
            >
              <Wallet size={20} color={colors.neutral[0]} />
              <Text style={styles.actionButtonText}>{t('submit_contribution')}</Text>
            </TouchableOpacity>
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
  groupCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[6],
    ...shadows.md,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  typeBadge: {
    backgroundColor: colors.primary[100],
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
  },
  typeText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary[700],
    fontWeight: '600',
  },
  statusBadge: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  amountValue: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: '700',
    color: colors.primary[600],
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  detailText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[50],
    padding: spacing[3],
    borderRadius: borderRadius.md,
    gap: spacing[2],
  },
  infoBannerText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[700],
    fontWeight: '500',
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0],
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    marginBottom: spacing[2],
    ...shadows.sm,
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberAvatarText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.primary[600],
  },
  memberInfo: {
    flex: 1,
    marginLeft: spacing[3],
  },
  memberName: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  memberPhone: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  memberBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  memberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.success[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  kycBadge: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
  },
  kycText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
  },
  cycleCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadows.sm,
  },
  cycleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  cycleNumber: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  cycleStatus: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
  },
  cycleStatusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
  },
  cycleDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cycleDue: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  cyclePool: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[600],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
    ...shadows.md,
  },
  actionButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[0],
  },
});
