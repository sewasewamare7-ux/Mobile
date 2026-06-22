import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Users,
  Wallet,
  Calendar,
  Clock,
  ChevronRight,
  Plus,
  CheckCircle,
  XCircle,
} from 'lucide-react-native';

interface AvailableGroup {
  group_id: string;
  group_name: string;
  group_type: 'WEEKLY' | 'MONTHLY';
  contribution_amount_etb: number;
  member_capacity: number;
  current_members: number;
  draw_day_of_week: number | null;
  draw_day_of_month: number | null;
  draw_time_eat: string;
  co_guarantor_required: boolean;
  status: string;
}

export default function GroupJoinListScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [groups, setGroups] = useState<AvailableGroup[]>([]);
  const [joinRequests, setJoinRequests] = useState<string[]>([]);

  const loadGroups = useCallback(async () => {
    if (!user) return;

    try {
      // Get active groups
      const { data, error } = await supabase
        .from('groups')
        .select(`
          group_id,
          group_name,
          group_type,
          contribution_amount_etb,
          member_capacity,
          draw_day_of_week,
          draw_day_of_month,
          draw_time_eat,
          co_guarantor_required,
          status
        `)
        .eq('status', 'ACTIVE')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get current member counts
      const groupsWithCounts = await Promise.all(
        (data || []).map(async (group) => {
          const { count } = await supabase
            .from('group_memberships')
            .select('*', { count: 'exact', head: true })
            .eq('group_id', group.group_id)
            .eq('status', 'ACTIVE');

          return {
            ...group,
            current_members: count || 0,
          };
        })
      );

      // Get user's existing join requests
      const { data: requests } = await supabase
        .from('group_memberships')
        .select('group_id')
        .eq('user_id', user.id)
        .eq('status', 'PENDING');

      const pendingGroupIds = (requests || []).map((r) => r.group_id);

      setGroups(groupsWithCounts as AvailableGroup[]);
      setJoinRequests(pendingGroupIds);
    } catch (error) {
      console.error('Error loading groups:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadGroups();
    setRefreshing(false);
  }, [loadGroups]);

  const handleJoinRequest = async (groupId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('group_memberships').insert({
        user_id: user.id,
        group_id: groupId,
        status: 'PENDING',
        requested_by: user.id,
      });

      if (error) throw error;

      // Create audit event
      await supabase.from('audit_events').insert({
        event_type: 'GROUP_JOIN_REQUEST',
        entity_type: 'group_membership',
        performed_by: user.id,
        source_channel: 'MOBILE',
        event_payload: { group_id: groupId },
      });

      setJoinRequests((prev) => [...prev, groupId]);
      Alert.alert(
        t('success'),
        getLanguage() === 'am'
          ? 'የቡድን ተቀላቀል ጥያቄ ተልኳል።'
          : 'Join request submitted successfully.'
      );
    } catch (error) {
      console.error('Error joining group:', error);
      Alert.alert(t('error'), t('error_generic'));
    }
  };

  const availableGroups = groups.filter((g) => g.current_members < g.member_capacity);
  const fullGroups = groups.filter((g) => g.current_members >= g.member_capacity);

  const getDayName = (dayOfWeek: number): string => {
    const days = getLanguage() === 'am'
      ? ['ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ', 'እሑድ']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days[dayOfWeek] || '';
  };

  const renderGroupCard = ({ item }: { item: AvailableGroup }) => {
    const hasRequested = joinRequests.includes(item.group_id);
    const isFull = item.current_members >= item.member_capacity;

    return (
      <View style={styles.groupCard}>
        <View style={styles.groupHeader}>
          <View style={styles.groupTypeBadge}>
            <Text style={styles.groupTypeText}>
              {item.group_type === 'WEEKLY' ? t('weekly_pool') : t('monthly_pool')}
            </Text>
          </View>
          {!isFull && !hasRequested && (
            <View style={styles.spotsBadge}>
              <Text style={styles.spotsText}>
                {item.member_capacity - item.current_members} {getLanguage() === 'am' ? 'ቀርተዋል' : 'spots'}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.groupName}>{item.group_name}</Text>

        <View style={styles.groupDetails}>
          <View style={styles.detailRow}>
            <Wallet size={16} color={colors.primary[600]} />
            <Text style={styles.detailText}>
              {formatCurrency(item.contribution_amount_etb)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Calendar size={16} color={colors.accent[600]} />
            <Text style={styles.detailText}>
              {item.group_type === 'WEEKLY'
                ? getDayName(item.draw_day_of_week || 0)
                : `${item.draw_day_of_month || 1}`}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Clock size={16} color={colors.secondary[600]} />
            <Text style={styles.detailText}>{item.draw_time_eat}</Text>
          </View>

          <View style={styles.detailRow}>
            <Users size={16} color={colors.neutral[500]} />
            <Text style={styles.detailText}>
              {item.current_members} / {item.member_capacity}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.joinButton,
            (hasRequested || isFull) && styles.joinButtonDisabled,
          ]}
          onPress={() => !hasRequested && !isFull && handleJoinRequest(item.group_id)}
          disabled={hasRequested || isFull}
        >
          {hasRequested ? (
            <>
              <CheckCircle size={18} color={colors.neutral[400]} />
              <Text style={styles.joinButtonDisabledText}>
                {getLanguage() === 'am' ? 'ተልኳል' : 'Requested'}
              </Text>
            </>
          ) : isFull ? (
            <>
              <XCircle size={18} color={colors.neutral[400]} />
              <Text style={styles.joinButtonDisabledText}>
                {getLanguage() === 'am' ? 'ሞላቷል' : 'Full'}
              </Text>
            </>
          ) : (
            <>
              <Plus size={18} color={colors.neutral[0]} />
              <Text style={styles.joinButtonText}>{t('join_group')}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>
            {'<'} {getLanguage() === 'am' ? 'ተመለስ' : 'Back'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {getLanguage() === 'am' ? 'ክፍት ቡድኖች' : 'Available Groups'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {getLanguage() === 'am'
            ? 'ለመቀላቀል ቡድን ምረጥ'
            : 'Select a group to join'}
        </Text>
      </View>

      <FlatList
        data={[...availableGroups, ...fullGroups]}
        keyExtractor={(item) => item.group_id}
        renderItem={renderGroupCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.primary[600]} style={styles.loader} />
          ) : (
            <View style={styles.emptyState}>
              <Users size={48} color={colors.neutral[300]} />
              <Text style={styles.emptyStateText}>
                {getLanguage() === 'am'
                  ? 'ክፍት ቡድኖች የሉም'
                  : 'No available groups'}
              </Text>
            </View>
          )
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
  backButton: {
    marginBottom: spacing[2],
  },
  backText: {
    color: colors.primary[600],
    fontSize: typography.fontSize.sm,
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
  listContent: {
    padding: spacing[4],
    paddingTop: spacing[3],
  },
  groupCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadows.sm,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  groupTypeBadge: {
    backgroundColor: colors.primary[100],
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
  },
  groupTypeText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary[700],
    fontWeight: '500',
  },
  spotsBadge: {
    backgroundColor: colors.success[100],
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
  },
  spotsText: {
    fontSize: typography.fontSize.xs,
    color: colors.success[700],
    fontWeight: '500',
  },
  groupName: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  groupDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
    marginBottom: spacing[3],
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  detailText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[600],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
  },
  joinButtonDisabled: {
    backgroundColor: colors.neutral[200],
  },
  joinButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.base,
    fontWeight: '600',
  },
  joinButtonDisabledText: {
    color: colors.neutral[500],
    fontSize: typography.fontSize.base,
    fontWeight: '500',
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
  loader: {
    marginTop: spacing[8],
  },
});
