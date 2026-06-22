import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, TextInput, Alert, Modal,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage, formatCurrency, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Search, Trophy, Plus, ChevronRight, ChevronLeft, Calendar, Users, Clock, PlayCircle, CheckCircle, XCircle, Video,
} from 'lucide-react-native';

interface AdminDraw {
  draw_id: string;
  group_name: string;
  cycle_number: number;
  draw_type: string;
  status: string;
  scheduled_at: string;
  started_at: string | null;
  completed_at: string | null;
  eligible_count: number | null;
  total_pool_etb: number | null;
  net_payout_etb: number | null;
  winner_membership_id: string | null;
  winner_name: string | null;
}

export default function AdminDrawsScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [draws, setDraws] = useState<AdminDraw[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'SCHEDULED' | 'WITNESS_OPEN' | 'IN_PROGRESS' | 'COMPLETED'>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadDraws = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('draw_sessions')
        .select(`*, groups (group_name), cycles (cycle_number)`)
        .order('scheduled_at', { ascending: false });
      if (error) throw error;
      const processed = (data || []).map((d: any) => ({
        draw_id: d.draw_id,
        group_name: d.groups?.group_name || 'Unknown',
        cycle_number: d.cycles?.cycle_number || 1,
        draw_type: d.draw_type,
        status: d.status,
        scheduled_at: d.scheduled_at,
        started_at: d.started_at,
        completed_at: d.completed_at,
        eligible_count: d.eligible_count,
        total_pool_etb: d.total_pool_etb,
        net_payout_etb: d.net_payout_etb,
        winner_membership_id: d.winner_membership_id,
        winner_name: null,
      }));
      setDraws(processed);
    } catch (error) {
      console.error('Error loading draws:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { loadDraws(); }, [loadDraws]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await loadDraws(); setRefreshing(false); }, [loadDraws]);

  const filteredDraws = draws.filter((d) => {
    const matchesSearch = d.group_name.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'ALL') return true;
    return d.status === activeFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return colors.primary[600];
      case 'WITNESS_OPEN': return colors.secondary[600];
      case 'IN_PROGRESS': return colors.warning[600];
      case 'COMPLETED': return colors.success[600];
      case 'CANCELLED': return colors.error[600];
      default: return colors.neutral[500];
    }
  };
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return Calendar;
      case 'WITNESS_OPEN': return Video;
      case 'IN_PROGRESS': return PlayCircle;
      case 'COMPLETED': return CheckCircle;
      case 'CANCELLED': return XCircle;
      default: return Trophy;
    }
  };

  const renderDrawCard = ({ item }: { item: AdminDraw }) => {
    const StatusIcon = getStatusIcon(item.status);
    const statusColor = getStatusColor(item.status);
    return (
      <TouchableOpacity style={styles.drawCard} onPress={() => router.push(`/admin/draws/${item.draw_id}`)}>
        <View style={styles.cardHeader}>
          <View style={styles.groupInfo}>
            <Text style={styles.groupName}>{item.group_name}</Text>
            <Text style={styles.cycleText}>Cycle {item.cycle_number}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <StatusIcon size={14} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>
        <View style={styles.timeRow}>
          <Clock size={16} color={colors.neutral[500]} />
          <Text style={styles.timeText}>{formatDateTime(item.scheduled_at)}</Text>
        </View>
        <View style={styles.poolRow}>
          <View style={styles.poolItem}>
            <Trophy size={18} color={colors.accent[600]} />
            <View style={styles.poolItemContent}>
              <Text style={styles.poolItemLabel}>{getLanguage() === 'am' ? 'Pool' : 'Pool'}</Text>
              <Text style={styles.poolItemValue}>{formatCurrency(item.total_pool_etb || 0)}</Text>
            </View>
          </View>
          <View style={styles.poolItem}>
            <Users size={18} color={colors.primary[600]} />
            <View style={styles.poolItemContent}>
              <Text style={styles.poolItemLabel}>{getLanguage() === 'am' ? 'Eligible' : 'Eligible'}</Text>
              <Text style={styles.poolItemValue}>{item.eligible_count || 0}</Text>
            </View>
          </View>
          {item.winner_membership_id && (
            <View style={styles.winnerBadge}>
              <CheckCircle size={14} color={colors.success[600]} />
              <Text style={styles.winnerText}>{getLanguage() === 'am' ? 'Winner' : 'Winner'}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{getLanguage() === 'am' ? 'ዕጣዎችን ያስተዳድሩ' : 'Manage Draws'}</Text>
          <Text style={styles.headerSubtitle}>{draws.length} {getLanguage() === 'am' ? 'ዕጣዎች' : 'draws'}</Text>
        </View>
        <TouchableOpacity style={styles.createButton} onPress={() => setShowCreateModal(true)}>
          <Plus size={20} color={colors.neutral[0]} />
        </TouchableOpacity>
      </View>
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color={colors.neutral[400]} />
          <TextInput style={styles.searchInput} placeholder={getLanguage() === 'am' ? 'ዕጣ ፈልግ...' : 'Search draws...'} placeholderTextColor={colors.neutral[400]} value={searchQuery} onChangeText={setSearchQuery} />
        </View>
      </View>
      <View style={styles.filterContainer}>
        {(['ALL', 'SCHEDULED', 'WITNESS_OPEN', 'IN_PROGRESS', 'COMPLETED'] as const).map((filter) => (
          <TouchableOpacity key={filter} style={[styles.filterButton, activeFilter === filter && styles.filterButtonActive]} onPress={() => setActiveFilter(filter)}>
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>{filter === 'ALL' ? 'All' : filter}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={filteredDraws}
        keyExtractor={(item) => item.draw_id}
        renderItem={renderDrawCard}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={isLoading ? <ActivityIndicator size="large" color={colors.primary[600]} style={styles.loader} /> : (
          <View style={styles.emptyState}>
            <Trophy size={48} color={colors.neutral[300]} />
            <Text style={styles.emptyStateText}>{getLanguage() === 'am' ? 'ምንም ዕጣዎች የሉም' : 'No draws found'}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral[50] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing[4], paddingTop: spacing[6], paddingBottom: spacing[4], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.neutral[100], justifyContent: 'center', alignItems: 'center' },
  headerContent: { flex: 1, marginLeft: spacing[3] },
  headerTitle: { fontSize: typography.fontSize['2xl'], fontWeight: '700', color: colors.neutral[900] },
  headerSubtitle: { fontSize: typography.fontSize.sm, color: colors.neutral[500], marginTop: spacing[1] },
  createButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[600], justifyContent: 'center', alignItems: 'center' },
  searchContainer: { paddingHorizontal: spacing[4], paddingVertical: spacing[3], backgroundColor: colors.neutral[0] },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.neutral[100], borderRadius: borderRadius.lg, paddingHorizontal: spacing[3], gap: spacing[2] },
  searchInput: { flex: 1, paddingVertical: spacing[2.5], fontSize: typography.fontSize.base, color: colors.neutral[900] },
  filterContainer: { flexDirection: 'row', paddingHorizontal: spacing[4], paddingVertical: spacing[2], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200], gap: spacing[2] },
  filterButton: { paddingVertical: spacing[1.5], paddingHorizontal: spacing[3], borderRadius: borderRadius.full, backgroundColor: colors.neutral[100] },
  filterButtonActive: { backgroundColor: colors.primary[600] },
  filterText: { fontSize: typography.fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
  filterTextActive: { color: colors.neutral[0], fontWeight: '600' },
  listContent: { padding: spacing[4], paddingTop: spacing[3] },
  drawCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[3], ...shadows.sm },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing[3] },
  groupInfo: { flex: 1 },
  groupName: { fontSize: typography.fontSize.lg, fontWeight: '600', color: colors.neutral[900] },
  cycleText: { fontSize: typography.fontSize.sm, color: colors.neutral[500], marginTop: spacing[0.5] },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[1], paddingHorizontal: spacing[2], borderRadius: borderRadius.sm, gap: spacing[1] },
  statusText: { fontSize: typography.fontSize.xs, fontWeight: '600' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[3] },
  timeText: { fontSize: typography.fontSize.base, color: colors.neutral[600] },
  poolRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  poolItem: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], flex: 1 },
  poolItemContent: { flex: 1 },
  poolItemLabel: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },
  poolItemValue: { fontSize: typography.fontSize.sm, fontWeight: '600', color: colors.neutral[900] },
  winnerBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], backgroundColor: colors.success[100], paddingVertical: spacing[1], paddingHorizontal: spacing[2], borderRadius: borderRadius.sm },
  winnerText: { fontSize: typography.fontSize.xs, color: colors.success[700], fontWeight: '600' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: spacing[12] },
  emptyStateText: { fontSize: typography.fontSize.lg, color: colors.neutral[500], marginTop: spacing[4] },
  loader: { marginTop: spacing[8] },
});
