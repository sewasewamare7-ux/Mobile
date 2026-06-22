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
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Shield,
  ChevronLeft,
  Clock,
  User,
  FileText,
  Filter,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ChevronRight,
  Globe,
  Eye,
} from 'lucide-react-native';

interface AuditEvent {
  audit_id: string;
  event_type: string;
  entity_type: string | null;
  entity_id: string | null;
  performed_by: string | null;
  performer_name: string | null;
  source_channel: string | null;
  event_payload: any;
  previous_state: any;
  new_state: any;
  event_at: string;
}

export default function AuditLogScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'CONTRIBUTION' | 'DRAW' | 'GROUP' | 'KYC' | 'USER'>('ALL');

  const loadEvents = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('audit_events')
        .select(`*, users (full_name)`)
        .order('event_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      const processed = (data || []).map((e: any) => ({
        audit_id: e.audit_id,
        event_type: e.event_type,
        entity_type: e.entity_type,
        entity_id: e.entity_id,
        performed_by: e.performed_by,
        performer_name: e.users?.full_name || 'System',
        source_channel: e.source_channel,
        event_payload: e.event_payload,
        previous_state: e.previous_state,
        new_state: e.new_state,
        event_at: e.event_at,
      }));
      setEvents(processed);
    } catch (error) {
      console.error('Error loading audit events:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  }, [loadEvents]);

  const filteredEvents = events.filter((e) => {
    const matchesSearch = e.event_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.performer_name || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeFilter === 'ALL') return true;
    return e.event_type.includes(activeFilter) || (e.entity_type || '').includes(activeFilter);
  });

  const getEventIcon = (eventType: string) => {
    if (eventType.includes('APPROVED')) return CheckCircle;
    if (eventType.includes('REJECTED')) return XCircle;
    if (eventType.includes('FRAUD') || eventType.includes('EXCEPTION')) return AlertTriangle;
    return FileText;
  };
  const getEventColor = (eventType: string) => {
    if (eventType.includes('APPROVED')) return colors.success[600];
    if (eventType.includes('REJECTED')) return colors.error[600];
    if (eventType.includes('FRAUD')) return colors.error[700];
    return colors.primary[600];
  };

  const renderEventCard = ({ item }: { item: AuditEvent }) => {
    const EventIcon = getEventIcon(item.event_type);
    const eventColor = getEventColor(item.event_type);
    return (
      <View style={styles.eventCard}>
        <View style={styles.eventHeader}>
          <View style={[styles.eventIcon, { backgroundColor: eventColor + '20' }]}>
            <EventIcon size={18} color={eventColor} />
          </View>
          <View style={styles.eventInfo}>
            <Text style={styles.eventType}>{item.event_type}</Text>
            <Text style={styles.eventEntity}>{item.entity_type || 'System'} {item.entity_id ? `• ${item.entity_id.slice(0, 8)}` : ''}</Text>
          </View>
          <Text style={styles.eventTime}>{formatDateTime(item.event_at)}</Text>
        </View>
        <View style={styles.eventFooter}>
          <View style={styles.performerRow}>
            <User size={14} color={colors.neutral[400]} />
            <Text style={styles.performerText}>{item.performer_name}</Text>
          </View>
          <View style={styles.channelRow}>
            <Globe size={14} color={colors.neutral[400]} />
            <Text style={styles.channelText}>{item.source_channel || 'SYSTEM'}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{getLanguage() === 'am' ? 'የኦዲት ምዝግብ' : 'Audit Log'}</Text>
          <Text style={styles.headerSubtitle}>{events.length} {getLanguage() === 'am' ? 'ዝርዝር' : 'events'}</Text>
        </View>
        <View style={styles.headerRight} />
      </View>
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color={colors.neutral[400]} />
          <TextInput style={styles.searchInput} placeholder={getLanguage() === 'am' ? 'ዝርዝር ፈልግ...' : 'Search events...'} placeholderTextColor={colors.neutral[400]} value={searchQuery} onChangeText={setSearchQuery} />
        </View>
      </View>
      <View style={styles.filterContainer}>
        {(['ALL', 'CONTRIBUTION', 'DRAW', 'GROUP', 'KYC', 'USER'] as const).map((filter) => (
          <TouchableOpacity key={filter} style={[styles.filterButton, activeFilter === filter && styles.filterButtonActive]} onPress={() => setActiveFilter(filter)}>
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>{filter === 'ALL' ? 'All' : filter}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={filteredEvents}
        keyExtractor={(item) => item.audit_id}
        renderItem={renderEventCard}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={isLoading ? <ActivityIndicator size="large" color={colors.primary[600]} style={styles.loader} /> : (
          <View style={styles.emptyState}>
            <Shield size={48} color={colors.neutral[300]} />
            <Text style={styles.emptyStateText}>{getLanguage() === 'am' ? 'ምንም ዝርዝር የለም' : 'No audit events'}</Text>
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
  headerRight: { width: 40 },
  searchContainer: { paddingHorizontal: spacing[4], paddingVertical: spacing[3], backgroundColor: colors.neutral[0] },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.neutral[100], borderRadius: borderRadius.lg, paddingHorizontal: spacing[3], gap: spacing[2] },
  searchInput: { flex: 1, paddingVertical: spacing[2.5], fontSize: typography.fontSize.base, color: colors.neutral[900] },
  filterContainer: { flexDirection: 'row', paddingHorizontal: spacing[4], paddingVertical: spacing[2], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200], gap: spacing[2] },
  filterButton: { paddingVertical: spacing[1.5], paddingHorizontal: spacing[3], borderRadius: borderRadius.full, backgroundColor: colors.neutral[100] },
  filterButtonActive: { backgroundColor: colors.primary[600] },
  filterText: { fontSize: typography.fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
  filterTextActive: { color: colors.neutral[0], fontWeight: '600' },
  listContent: { padding: spacing[4], paddingTop: spacing[3] },
  eventCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[3], ...shadows.sm },
  eventHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing[3] },
  eventIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: spacing[3] },
  eventInfo: { flex: 1 },
  eventType: { fontSize: typography.fontSize.sm, fontWeight: '600', color: colors.neutral[900] },
  eventEntity: { fontSize: typography.fontSize.xs, color: colors.neutral[500], marginTop: spacing[0.5] },
  eventTime: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },
  eventFooter: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing[3], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
  performerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  performerText: { fontSize: typography.fontSize.xs, color: colors.neutral[500] },
  channelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  channelText: { fontSize: typography.fontSize.xs, color: colors.neutral[500] },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: spacing[12] },
  emptyStateText: { fontSize: typography.fontSize.lg, color: colors.neutral[500], marginTop: spacing[4] },
  loader: { marginTop: spacing[8] },
});
