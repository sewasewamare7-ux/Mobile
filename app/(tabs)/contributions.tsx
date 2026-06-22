import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency, formatDate, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Wallet,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  ChevronRight,
  Plus,
  XCircle,
  HelpCircle,
} from 'lucide-react-native';

interface Contribution {
  submission_id: string;
  contribution_amount_etb: number;
  declared_payment_date: string;
  bank_name: string;
  transaction_reference: string | null;
  status: string;
  submitted_at: string;
  review_status: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  groups: {
    group_name: string;
  group_type: string;
  contribution_amount_etb: number;
  contribution_name: string | null;
  cycles: {
      cycle_number: number;
      status: string;
    } | null;
  };
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return colors.success[600];
    case 'REJECTED':
      return colors.error[600];
    case 'NEEDS_CLARIFICATION':
      return colors.warning[600];
    case 'DUPLICATE_FLAGGED':
    case 'FRAUD_REVIEW':
      return colors.error[700];
    case 'UNDER_REVIEW':
      return colors.primary[600];
    default:
      return colors.neutral[500];
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return CheckCircle;
    case 'REJECTED':
      return XCircle;
    case 'NEEDS_CLARIFICATION':
      return HelpCircle;
    case 'DUPLICATE_FLAGGED':
    case 'FRAUD_REVIEW':
      return AlertCircle;
    case 'UNDER_REVIEW':
      return Clock;
    default:
      return FileText;
  }
};

export default function ContributionsScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');

  const loadContributions = useCallback(async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('contribution_submissions')
        .select(`
          submission_id,
          contribution_amount_etb,
          declared_payment_date,
          bank_name,
          transaction_reference,
          status,
          submitted_at,
          approved_at,
          rejection_reason,
          groups (
            group_name,
            group_type,
            contribution_name
          )
        `)
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false });

      const { data, error } = await query;

      if (error) throw error;

      setContributions((data || []) as unknown as Contribution[]);
    } catch (error) {
      console.error('Error loading contributions:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadContributions();
  }, [loadContributions]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadContributions();
    setRefreshing(false);
  }, [loadContributions]);

  const filteredContributions = contributions.filter((c) => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'PENDING') return ['SUBMITTED', 'UNDER_REVIEW', 'NEEDS_CLARIFICATION'].includes(c.status);
    return c.status === activeFilter;
  });

  const getStatusLabel = (status: string): string => {
    switch (status) {
      case 'SUBMITTED':
        return getLanguage() === 'am' ? 'ተልኳል' : 'Submitted';
      case 'UNDER_REVIEW':
        return getLanguage() === 'am' ? 'ንጽጽን በሚቀጥልበት' : 'Under Review';
      case 'APPROVED':
        return getLanguage() === 'am' ? 'ተፈቅዶታል' : 'Approved';
      case 'REJECTED':
        return getLanguage() === 'am' ? 'ተቀባይነት የለውም' : 'Rejected';
      case 'NEEDS_CLARIFICATION':
        return getLanguage() === 'am' ? 'ግልጽ ማድረጊያ ያስፈልጋል' : 'Needs Clarification';
      case 'DUPLICATE_FLAGGED':
        return getLanguage() === 'am' ? 'እንደገና ተመልክቷል' : 'Duplicate Flagged';
      case 'FRAUD_REVIEW':
        return getLanguage() === 'am' ? 'ማጭበብበት ግምገማ' : 'Fraud Review';
      default:
        return status;
    }
  };

  const renderContributionCard = ({ item }: { item: Contribution }) => {
    const StatusIcon = getStatusIcon(item.status);
    const statusColor = getStatusColor(item.status);
    const group = item.groups;

    return (
      <TouchableOpacity
        style={styles.contributionCard}
        onPress={() => router.push(`/contributions/${item.submission_id}`)}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <StatusIcon size={14} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {getStatusLabel(item.status)}
            </Text>
          </View>
          <Text style={styles.dateText}>
            {formatDate(item.submitted_at)}
          </Text>
        </View>

        <Text style={styles.groupName}>{group?.group_name || 'Unknown Group'}</Text>

        <View style={styles.amountRow}>
          <Text style={styles.amountLabel}>{t('amount')}</Text>
          <Text style={styles.amountValue}>
            {formatCurrency(item.contribution_amount_etb)}
          </Text>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>{t('bank_name')}</Text>
            <Text style={styles.detailValue}>{item.bank_name}</Text>
          </View>
          {item.transaction_reference && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>{getLanguage() === 'am' ? 'ማመልክቻ' : 'Ref'}</Text>
              <Text style={styles.detailValue}>{item.transaction_reference}</Text>
            </View>
          )}
        </View>

        {item.status === 'REJECTED' && item.rejection_reason && (
          <View style={styles.rejectionNote}>
            <AlertCircle size={16} color={colors.error[500]} />
            <Text style={styles.rejectionText}>{item.rejection_reason}</Text>
          </View>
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
        <Text style={styles.headerTitle}>{t('contributions')}</Text>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={() => router.push('/contributions/submit')}
        >
          <Plus size={20} color={colors.neutral[0]} />
          <Text style={styles.submitButtonText}>{t('submit')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filtersContainer}>
        {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterButton, activeFilter === filter && styles.filterButtonActive]}
            onPress={() => setActiveFilter(filter)}
          >
            <Text
              style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}
            >
              {filter === 'ALL'
                ? getLanguage() === 'am' ? 'ሁሉም' : 'All'
                : filter === 'PENDING'
                  ? getLanguage() === 'am' ? 'በመጠባበቅ' : 'Pending'
                  : filter === 'APPROVED'
                    ? getLanguage() === 'am' ? 'ተፈቅዶታል' : 'Approved'
                    : getLanguage() === 'am' ? 'ተቀባይነት የለውም' : 'Rejected'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredContributions}
        keyExtractor={(item) => item.submission_id}
        renderItem={renderContributionCard}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Wallet size={48} color={colors.neutral[300]} />
            <Text style={styles.emptyStateText}>
              {activeFilter === 'ALL'
                ? getLanguage() === 'am'
                  ? 'ምንም መዋጮዎች የሉም'
                  : 'No contributions yet'
                : getLanguage() === 'am'
                  ? 'በዚህ ሁኔታ ውስጥ ምንም የለም'
                  : 'No contributions in this status'}
            </Text>
            {activeFilter === 'ALL' && (
              <TouchableOpacity
                style={styles.emptyStateButton}
                onPress={() => router.push('/contributions/submit')}
              >
                <Text style={styles.emptyStateButtonText}>
                  {getLanguage() === 'am' ? 'መዋጮ አስገባ' : 'Submit Contribution'}
                </Text>
              </TouchableOpacity>
            )}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[600],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.lg,
    gap: spacing[1],
  },
  submitButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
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
  },
  listContent: {
    padding: spacing[4],
    paddingTop: spacing[3],
  },
  contributionCard: {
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
  dateText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
  },
  groupName: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
    paddingBottom: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  amountLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  amountValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    color: colors.primary[600],
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
    marginBottom: spacing[0.5],
  },
  detailValue: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[700],
  },
  rejectionNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.error[50],
    padding: spacing[2],
    borderRadius: borderRadius.sm,
    marginTop: spacing[2],
    gap: spacing[2],
  },
  rejectionText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.error[700],
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing[2],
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
    marginBottom: spacing[4],
    textAlign: 'center',
  },
  emptyStateButton: {
    backgroundColor: colors.primary[600],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[6],
    borderRadius: borderRadius.lg,
  },
  emptyStateButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.base,
    fontWeight: '600',
  },
});
