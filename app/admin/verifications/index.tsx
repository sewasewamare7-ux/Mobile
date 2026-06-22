import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Filter,
  Clock,
  User,
  Building,
  Wallet,
  AlertCircle,
  ChevronRight,
  CheckCircle,
  XCircle,
  HelpCircle,
  Clock as ClockIcon,
} from 'lucide-react-native';

interface VerificationItem {
  submission_id: string;
  user_id: string;
  user_full_name: string;
  user_phone: string;
  group_id: string;
  group_name: string;
  contribution_amount_etb: number;
  declared_payment_date: string;
  bank_name: string;
  bank_branch: string;
  depositor_name: string;
  transaction_reference: string | null;
  payment_slip_url: string;
  status: string;
  submitted_at: string;
  hours_pending: number;
  sla_status: 'GREEN' | 'AMBER' | 'RED';
}

const SLA_WARNING_HOURS = 24;
const SLA_CRITICAL_HOURS = 48;

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return CheckCircle;
    case 'REJECTED':
      return XCircle;
    case 'NEEDS_CLARIFICATION':
      return HelpCircle;
    default:
      return ClockIcon;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return colors.success[600];
    case 'REJECTED':
      return colors.error[600];
    case 'NEEDS_CLARIFICATION':
      return colors.warning[600];
    default:
      return colors.neutral[500];
  }
};

export default function VerificationQueueScreen() {
  const { user, userRoles } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [verifications, setVerifications] = useState<VerificationItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'SLA_AMBER' | 'SLA_RED'>('ALL');

  const loadVerifications = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('contribution_submissions')
        .select(`
          submission_id,
          user_id,
          contribution_amount_etb,
          declared_payment_date,
          bank_name,
          bank_branch,
          depositor_name,
          transaction_reference,
          payment_slip_url,
          status,
          submitted_at,
          users (full_name, phone_number),
          groups (group_id, group_name)
        `)
        .in('status', ['SUBMITTED', 'UNDER_REVIEW', 'NEEDS_CLARIFICATION'])
        .order('submitted_at', { ascending: true });

      if (error) throw error;

      const processed = (data || []).map((v: any) => {
        const submittedDate = new Date(v.submitted_at);
        const hoursPending = Math.floor(
          (Date.now() - submittedDate.getTime()) / (1000 * 60 * 60)
        );

        let slaStatus: 'GREEN' | 'AMBER' | 'RED' = 'GREEN';
        if (hoursPending >= SLA_CRITICAL_HOURS) {
          slaStatus = 'RED';
        } else if (hoursPending >= SLA_WARNING_HOURS) {
          slaStatus = 'AMBER';
        }

        return {
          submission_id: v.submission_id,
          user_id: v.user_id,
          user_full_name: v.users?.full_name || 'Unknown',
          user_phone: v.users?.phone_number || '',
          group_id: v.groups?.group_id || '',
          group_name: v.groups?.group_name || '',
          contribution_amount_etb: v.contribution_amount_etb,
          declared_payment_date: v.declared_payment_date,
          bank_name: v.bank_name,
          bank_branch: v.bank_branch,
          depositor_name: v.depositor_name,
          transaction_reference: v.transaction_reference,
          payment_slip_url: v.payment_slip_url,
          status: v.status,
          submitted_at: v.submitted_at,
          hours_pending: hoursPending,
          sla_status: slaStatus,
        };
      });

      setVerifications(processed);
    } catch (error) {
      console.error('Error loading verifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadVerifications();
  }, [loadVerifications]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadVerifications();
    setRefreshing(false);
  }, [loadVerifications]);

  const filteredVerifications = verifications.filter((v) => {
    const matchesSearch =
      v.user_full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.group_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.bank_name.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'SLA_AMBER') return v.sla_status === 'AMBER' || v.sla_status === 'RED';
    if (activeFilter === 'SLA_RED') return v.sla_status === 'RED';
    return true;
  });

  const slaAmberCount = verifications.filter(
    (v) => v.sla_status === 'AMBER' || v.sla_status === 'RED'
  ).length;
  const slaRedCount = verifications.filter((v) => v.sla_status === 'RED').length;

  const getVerificationCard = ({ item }: { item: VerificationItem }) => {
    const StatusIcon = getStatusIcon(item.status);
    const statusColor = getStatusColor(item.status);

    return (
      <TouchableOpacity
        style={[
          styles.verificationCard,
          item.sla_status === 'RED' && styles.verificationCardRed,
          item.sla_status === 'AMBER' && styles.verificationCardAmber,
        ]}
        onPress={() => router.push(`/admin/verifications/${item.submission_id}`)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.user_full_name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{item.user_full_name}</Text>
              <Text style={styles.userPhone}>{item.user_phone}</Text>
            </View>
          </View>

          <View style={[styles.slaBadge,
            item.sla_status === 'RED' && styles.slaBadgeRed,
            item.sla_status === 'AMBER' && styles.slaBadgeAmber,
            item.sla_status === 'GREEN' && styles.slaBadgeGreen,
          ]}>
            <Clock size={12} color={
              item.sla_status === 'RED' ? colors.error[600] :
              item.sla_status === 'AMBER' ? colors.warning[600] :
              colors.success[600]
            } />
            <Text style={[styles.slaText,
              item.sla_status === 'RED' && styles.slaTextRed,
              item.sla_status === 'AMBER' && styles.slaTextAmber,
            ]}>
              {item.hours_pending}h
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Building size={16} color={colors.neutral[400]} />
            <Text style={styles.infoText}>{item.group_name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Wallet size={16} color={colors.neutral[400]} />
            <Text style={styles.infoText}>{formatCurrency(item.contribution_amount_etb)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Building size={16} color={colors.neutral[400]} />
            <Text style={styles.infoText}>{item.bank_name} - {item.bank_branch}</Text>
          </View>
          <View style={styles.infoRow}>
            <User size={16} color={colors.neutral[400]} />
            <Text style={styles.infoText}>{item.depositor_name}</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.statusContainer}>
            <StatusIcon size={16} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status === 'SUBMITTED' ? (getLanguage() === 'am' ? 'ተልኳል' : 'Submitted') :
               item.status === 'UNDER_REVIEW' ? (getLanguage() === 'am' ? 'ንጽጽን በሚቀጥልበት' : 'Under Review') :
               item.status === 'NEEDS_CLARIFICATION' ? (getLanguage() === 'am' ? 'ግልጽ ማድረጊያ ያስፈልጋል' : 'Needs Clarification') :
               item.status}
            </Text>
          </View>
          <ChevronRight size={20} color={colors.neutral[400]} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>{getLanguage() === 'am' ? '← ተመለስ' : '← Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('verification_queue')}</Text>
        <Text style={styles.headerSubtitle}>
          {verifications.length} {getLanguage() === 'am' ? 'በመጠባበቅ ላይ' : 'pending'}
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color={colors.neutral[400]} />
          <TextInput
            style={styles.searchInput}
            placeholder={getLanguage() === 'am' ? 'ፈልግ...' : 'Search...'}
            placeholderTextColor={colors.neutral[400]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, activeFilter === 'ALL' && styles.filterButtonActive]}
          onPress={() => setActiveFilter('ALL')}
        >
          <Text style={[styles.filterText, activeFilter === 'ALL' && styles.filterTextActive]}>
            {getLanguage() === 'am' ? 'ሁሉም' : 'All'} ({verifications.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, activeFilter === 'SLA_AMBER' && styles.filterButtonActiveWarning]}
          onPress={() => setActiveFilter('SLA_AMBER')}
        >
          <AlertCircle size={14} color={colors.warning[600]} />
          <Text style={[styles.filterText, activeFilter === 'SLA_AMBER' && styles.filterTextActiveWarning]}>
            {getLanguage() === 'am' ? 'ማስጠንቀቂያ' : 'Warning'} ({slaAmberCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, activeFilter === 'SLA_RED' && styles.filterButtonActiveError]}
          onPress={() => setActiveFilter('SLA_RED')}
        >
          <AlertCircle size={14} color={colors.error[600]} />
          <Text style={[styles.filterText, activeFilter === 'SLA_RED' && styles.filterTextActiveError]}>
            {getLanguage() === 'am' ? 'አስቸኳይ' : 'Critical'} ({slaRedCount})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredVerifications}
        keyExtractor={(item) => item.submission_id}
        renderItem={getVerificationCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.primary[600]} style={styles.loader} />
          ) : (
            <View style={styles.emptyState}>
              <CheckCircle size={48} color={colors.success[500]} />
              <Text style={styles.emptyStateText}>
                {getLanguage() === 'am' ? 'ሁሉም ተገምግመዋል!' : 'All verified!'}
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
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[1.5],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[100],
    gap: spacing[1],
  },
  filterButtonActive: {
    backgroundColor: colors.primary[100],
  },
  filterButtonActiveWarning: {
    backgroundColor: colors.warning[100],
  },
  filterButtonActiveError: {
    backgroundColor: colors.error[100],
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
  },
  filterTextActive: {
    color: colors.primary[700],
    fontWeight: '600',
  },
  filterTextActiveWarning: {
    color: colors.warning[700],
    fontWeight: '600',
  },
  filterTextActiveError: {
    color: colors.error[700],
    fontWeight: '600',
  },
  listContent: {
    padding: spacing[4],
    paddingTop: spacing[3],
  },
  verificationCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadows.sm,
  },
  verificationCardRed: {
    borderLeftWidth: 4,
    borderLeftColor: colors.error[500],
  },
  verificationCardAmber: {
    borderLeftWidth: 4,
    borderLeftColor: colors.warning[500],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.primary[600],
  },
  userDetails: {
    marginLeft: spacing[3],
  },
  userName: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  userPhone: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  slaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
    gap: spacing[1],
  },
  slaBadgeRed: {
    backgroundColor: colors.error[100],
  },
  slaBadgeAmber: {
    backgroundColor: colors.warning[100],
  },
  slaBadgeGreen: {
    backgroundColor: colors.success[100],
  },
  slaText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.neutral[700],
  },
  slaTextRed: {
    color: colors.error[700],
  },
  slaTextAmber: {
    color: colors.warning[700],
  },
  cardBody: {
    marginBottom: spacing[3],
    gap: spacing[2],
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  infoText: {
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
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  statusText: {
    fontSize: typography.fontSize.sm,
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
  },
  loader: {
    marginTop: spacing[8],
  },
});
