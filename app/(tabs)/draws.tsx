import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency, formatDate, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Trophy,
  Calendar,
  Users,
  ChevronRight,
  Clock,
  Video,
  CheckCircle,
  XCircle,
  PlayCircle,
} from 'lucide-react-native';

interface Draw {
  draw_id: string;
  draw_type: string;
  status: string;
  scheduled_at: string;
  started_at: string | null;
  completed_at: string | null;
  eligible_count: number | null;
  total_pool_etb: number | null;
  net_payout_etb: number | null;
  winner_membership_id: string | null;
  group_name: string;
  group_type: string;
  group_id: string;
  cycle_number: number;
  is_member_eligible: boolean;
  has_won: boolean;
}

const getDrawStatusColor = (status: string) => {
  switch (status) {
    case 'SCHEDULED':
      return colors.primary[600];
    case 'WITNESS_OPEN':
    case 'IN_PROGRESS':
      return colors.warning[600];
    case 'COMPLETED':
      return colors.success[600];
    case 'CANCELLED':
    case 'FAILED':
      return colors.error[600];
    default:
      return colors.neutral[500];
  }
};

const getDrawStatusIcon = (status: string) => {
  switch (status) {
    case 'SCHEDULED':
      return Calendar;
    case 'WITNESS_OPEN':
      return Video;
    case 'IN_PROGRESS':
      return PlayCircle;
    case 'COMPLETED':
      return CheckCircle;
    case 'CANCELLED':
    case 'FAILED':
      return XCircle;
    default:
      return Trophy;
  }
};

export default function DrawsScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [draws, setDraws] = useState<Draw[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'all'>('upcoming');

  const loadDraws = useCallback(async () => {
    if (!user) return;

    try {
      // Get user's group memberships
      const { data: memberships } = await supabase
        .from('group_memberships')
        .select('group_id, membership_id')
        .eq('user_id', user.id)
        .eq('status', 'ACTIVE');

      const groupIds = (memberships || []).map((m) => m.group_id);

      if (groupIds.length === 0) {
        setDraws([]);
        setIsLoading(false);
        return;
      }

      // Fetch draws for user's groups
      const { data: drawsData, error } = await supabase
        .from('draw_sessions')
        .select(`
          draw_id,
          draw_type,
          status,
          scheduled_at,
          started_at,
          completed_at,
          eligible_count,
          total_pool_etb,
          net_payout_etb,
          winner_membership_id,
          group_id,
          cycles!inner (
            cycle_number,
            group_id
          )
        `)
        .in('group_id', groupIds)
        .order('scheduled_at', { ascending: true });

      if (error) throw error;

      // Get group info
      const { data: groupsData } = await supabase
        .from('groups')
        .select('group_id, group_name, group_type')
        .in('group_id', groupIds);

      const groupsMap = new Map((groupsData || []).map((g) => [g.group_id, g]));

      const processedDraws: Draw[] = (drawsData || []).map((d: any) => {
        const group = groupsMap.get(d.group_id);
        return {
          draw_id: d.draw_id,
          draw_type: d.draw_type,
          status: d.status,
          scheduled_at: d.scheduled_at,
          started_at: d.started_at,
          completed_at: d.completed_at,
          eligible_count: d.eligible_count,
          total_pool_etb: d.total_pool_etb,
          net_payout_etb: d.net_payout_etb,
          winner_membership_id: d.winner_membership_id,
          group_name: group?.group_name || 'Unknown',
          group_type: group?.group_type || 'WEEKLY',
          group_id: d.group_id,
          cycle_number: d.cycles?.cycle_number || 1,
          is_member_eligible: true,
          has_won: false,
        };
      });

      setDraws(processedDraws);
    } catch (error) {
      console.error('Error loading draws:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDraws();
  }, [loadDraws]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadDraws();
    setRefreshing(false);
  }, [loadDraws]);

  const now = new Date();
  const upcomingDraws = draws.filter((d) => new Date(d.scheduled_at) > now);
  const completedDraws = draws.filter(
    (d) => d.status === 'COMPLETED' || d.status === 'CANCELLED'
  );

  const currentList =
    activeTab === 'upcoming'
      ? upcomingDraws
      : activeTab === 'completed'
        ? completedDraws
        : draws;

  const getDrawStatusLabel = (status: string): string => {
    switch (status) {
      case 'SCHEDULED':
        return getLanguage() === 'am' ? 'ተይዟል' : 'Scheduled';
      case 'WITNESS_OPEN':
        return getLanguage() === 'am' ? 'ምስክር ህይት' : 'Witness Live';
      case 'IN_PROGRESS':
        return getLanguage() === 'am' ? 'በሂደት ላይ' : 'In Progress';
      case 'COMPLETED':
        return getLanguage() === 'am' ? 'ተጠናቋል' : 'Completed';
      case 'CANCELLED':
        return getLanguage() === 'am' ? 'ተሰራርቷል' : 'Cancelled';
      default:
        return status;
    }
  };

  const canJoinWitness = (draw: Draw): boolean => {
    if (draw.status === 'WITNESS_OPEN') return true;
    if (draw.status === 'IN_PROGRESS') return true;
    return false;
  };

  const renderDrawCard = ({ item }: { item: Draw }) => {
    const StatusIcon = getDrawStatusIcon(item.status);
    const statusColor = getDrawStatusColor(item.status);

    return (
      <TouchableOpacity
        style={styles.drawCard}
        onPress={() => router.push(`/draws/${item.draw_id}`)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.groupInfo}>
            <Text style={styles.groupName}>{item.group_name}</Text>
            <Text style={styles.cycleNumber}>
              {getLanguage() === 'am' ? 'ዑደት' : 'Cycle'} {item.cycle_number}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <StatusIcon size={14} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {getDrawStatusLabel(item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.timeRow}>
          <Clock size={16} color={colors.neutral[500]} />
          <Text style={styles.timeText}>
            {formatDateTime(item.scheduled_at)}
          </Text>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Trophy size={20} color={colors.accent[600]} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>
                {getLanguage() === 'am' ? 'ጠቅላላ መጠን' : 'Total Pool'}
              </Text>
              <Text style={styles.detailValue}>
                {formatCurrency(item.total_pool_etb || 0)}
              </Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <Users size={20} color={colors.primary[600]} />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('eligible_members')}</Text>
              <Text style={styles.detailValue}>{item.eligible_count || 0}</Text>
            </View>
          </View>
        </View>

        {canJoinWitness(item) && (
          <TouchableOpacity
            style={styles.witnessButton}
            onPress={() => router.push(`/witness/${item.draw_id}`)}
          >
            <Video size={18} color={colors.neutral[0]} />
            <Text style={styles.witnessButtonText}>
              {getLanguage() === 'am' ? 'ምስክር ተቀላቀል' : 'Join Witness'}
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.cardFooter}>
          <ChevronRight size={20} color={colors.neutral[400]} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('draws')}</Text>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'upcoming' && styles.tabActive]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text style={[styles.tabText, activeTab === 'upcoming' && styles.tabTextActive]}>
            {getLanguage() === 'am' ? 'የሚመጣ' : 'Upcoming'} ({upcomingDraws.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.tabActive]}
          onPress={() => setActiveTab('completed')}
        >
          <Text style={[styles.tabText, activeTab === 'completed' && styles.tabTextActive]}>
            {getLanguage() === 'am' ? 'ተጠናቋል' : 'Completed'} ({completedDraws.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.tabActive]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.tabTextActive]}>
            {getLanguage() === 'am' ? 'ሁሉም' : 'All'} ({draws.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={currentList}
        keyExtractor={(item) => item.draw_id}
        renderItem={renderDrawCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Trophy size={48} color={colors.neutral[300]} />
            <Text style={styles.emptyStateText}>
              {activeTab === 'upcoming'
                ? getLanguage() === 'am'
                  ? 'የሚመጡ ዕጣዎች የሉም'
                  : 'No upcoming draws'
                : activeTab === 'completed'
                  ? getLanguage() === 'am'
                    ? 'የተጠናቀቁ ዕጣዎች የሉም'
                    : 'No completed draws'
                  : getLanguage() === 'am'
                    ? 'ዕጣዎች የሉም'
                    : 'No draws available'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[50],
  },
  header: {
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
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
    gap: spacing[2],
  },
  tab: {
    flex: 1,
    paddingVertical: spacing[2],
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary[600],
  },
  tabText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    fontWeight: '500',
  },
  tabTextActive: {
    color: colors.primary[600],
    fontWeight: '600',
  },
  listContent: {
    padding: spacing[4],
    paddingTop: spacing[3],
  },
  drawCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[3],
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  cycleNumber: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[0.5],
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
    gap: spacing[1],
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  timeText: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[700],
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing[2],
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
  },
  detailValue: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.neutral[900],
    marginTop: spacing[0.5],
  },
  witnessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary[600],
    paddingVertical: spacing[2.5],
    borderRadius: borderRadius.md,
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  witnessButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.base,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: spacing[2],
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing[12],
  },
  emptyStateText: {
    fontSize: typography.fontSize.lg,
    color: colors.neutral[500],
    marginTop: spacing[4],
    textAlign: 'center',
  },
});
