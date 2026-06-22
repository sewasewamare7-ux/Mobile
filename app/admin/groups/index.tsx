import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Users,
  Plus,
  ChevronRight,
  ChevronLeft,
  Wallet,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Filter,
} from 'lucide-react-native';

interface AdminGroup {
  group_id: string;
  group_name: string;
  group_type: 'WEEKLY' | 'MONTHLY';
  contribution_amount_etb: number;
  member_capacity: number;
  current_members: number;
  draw_day_of_week: number | null;
  draw_day_of_month: number | null;
  draw_time_eat: string;
  status: string;
  seleme_enabled: boolean;
  co_guarantor_required: boolean;
  dagna_enabled: boolean;
  created_at: string;
}

export default function AdminGroupsScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [groups, setGroups] = useState<AdminGroup[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ACTIVE' | 'DRAFT' | 'PENDING_APPROVAL'>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadGroups = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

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

      setGroups(groupsWithCounts as AdminGroup[]);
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

  const filteredGroups = groups.filter((g) => {
    const matchesSearch = g.group_name.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'ALL') return true;
    return g.status === activeFilter;
  });

  const getDayName = (dayOfWeek: number) => {
    const days = getLanguage() === 'am'
      ? ['ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ', 'እሑድ']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days[dayOfWeek] || '';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return colors.success[600];
      case 'DRAFT': return colors.neutral[500];
      case 'PENDING_APPROVAL': return colors.warning[600];
      case 'SUSPENDED': return colors.error[600];
      default: return colors.neutral[500];
    }
  };

  const renderGroupCard = ({ item }: { item: AdminGroup }) => (
    <TouchableOpacity
      style={styles.groupCard}
      onPress={() => router.push(`/admin/groups/${item.group_id}`)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.groupTypeBadge}>
          <Text style={styles.groupTypeText}>
            {item.group_type === 'WEEKLY' ? t('weekly_pool') : t('monthly_pool')}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status}
          </Text>
        </View>
      </View>

      <Text style={styles.groupName}>{item.group_name}</Text>

      <View style={styles.groupDetails}>
        <View style={styles.detailRow}>
          <Wallet size={16} color={colors.primary[600]} />
          <Text style={styles.detailText}>{formatCurrency(item.contribution_amount_etb)}</Text>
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
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.memberRow}>
          <Users size={18} color={colors.neutral[500]} />
          <Text style={styles.memberText}>
            {item.current_members} / {item.member_capacity}
          </Text>
        </View>
        <ChevronRight size={20} color={colors.neutral[400]} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            {getLanguage() === 'am' ? 'ቡድኖችን ያስተዳድሩ' : 'Manage Groups'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {groups.length} {getLanguage() === 'am' ? 'ቡድኖች' : 'groups'}
          </Text>
        </View>
        <TouchableOpacity style={styles.createButton} onPress={() => setShowCreateModal(true)}>
          <Plus size={20} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color={colors.neutral[400]} />
          <TextInput
            style={styles.searchInput}
            placeholder={getLanguage() === 'am' ? 'ቡድን ፈልግ...' : 'Search groups...'}
            placeholderTextColor={colors.neutral[400]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.filterContainer}>
        {(['ALL', 'ACTIVE', 'DRAFT', 'PENDING_APPROVAL'] as const).map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterButton, activeFilter === filter && styles.filterButtonActive]}
            onPress={() => setActiveFilter(filter)}
          >
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
              {filter === 'ALL' ? (getLanguage() === 'am' ? 'ሁሉም' : 'All')
                : filter === 'ACTIVE' ? (getLanguage() === 'am' ? 'ንቁ' : 'Active')
                : filter === 'DRAFT' ? (getLanguage() === 'am' ? 'ረቂቅ' : 'Draft')
                : (getLanguage() === 'am' ? 'መጠበቅ' : 'Pending')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredGroups}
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
                {getLanguage() === 'am' ? 'ምንም ቡድኖች የሉም' : 'No groups found'}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[6],
    paddingBottom: spacing[4],
    backgroundColor: colors.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
    marginLeft: spacing[3],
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
  createButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[600],
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colors.neutral[0],
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[100],
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing[3],
    gap: spacing[2],
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing[2.5],
    fontSize: typography.fontSize.base,
    color: colors.neutral[900],
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    backgroundColor: colors.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[200],
    gap: spacing[2],
  },
  filterButton: {
    paddingVertical: spacing[1.5],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[100],
  },
  filterButtonActive: {
    backgroundColor: colors.primary[600],
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    fontWeight: '500',
  },
  filterTextActive: {
    color: colors.neutral[0],
    fontWeight: '600',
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
  cardHeader: {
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
  statusBadge: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
  },
  groupName: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  groupDetails: {
    flexDirection: 'row',
    gap: spacing[4],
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
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  memberText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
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
  },
  loader: {
    marginTop: spacing[8],
  },
});
