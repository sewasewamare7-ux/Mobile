import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft,
  Trophy,
  Calendar,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  PlayCircle,
  Video,
  Crown,
  AlertTriangle,
  Shield,
  Star,
} from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface DrawDetail {
  draw_id: string;
  group_id: string;
  cycle_id: string;
  draw_type: string;
  status: string;
  scheduled_at: string;
  started_at: string | null;
  completed_at: string | null;
  eligible_count: number | null;
  total_pool_etb: number | null;
  mfi_reserve_etb: number | null;
  net_payout_etb: number | null;
  winner_membership_id: string | null;
  randomness_policy: string | null;
  draw_seed: string | null;
  witness_session_id: string | null;
  draw_result_notes: string | null;
  cancelled_reason: string | null;
  group_name: string;
  cycle_number: number;
}

interface WinnerInfo {
  membership_id: string;
  full_name: string;
  phone_number: string;
  draw_sequence: number;
}

export default function DrawDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [draw, setDraw] = useState<DrawDetail | null>(null);
  const [winner, setWinner] = useState<WinnerInfo | null>(null);
  const [isEligible, setIsEligible] = useState(false);
  const [hasJoinedWitness, setHasJoinedWitness] = useState(false);

  useEffect(() => {
    if (id) loadDraw();
  }, [id]);

  const loadDraw = async () => {
    if (!id || !user) return;
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from('draw_sessions')
        .select(`
          *,
          groups (group_name),
          cycles (cycle_number)
        `)
        .eq('draw_id', id)
        .single();

      if (data) {
        const processed = {
          ...data,
          group_name: (data.groups as any)?.group_name || 'Unknown',
          cycle_number: (data.cycles as any)?.cycle_number || 1,
        };
        setDraw(processed as DrawDetail);

        // Check if winner
        if (data.winner_membership_id) {
          const { data: winnerData } = await supabase
            .from('group_memberships')
            .select(`
              membership_id,
              draw_sequence,
              users (full_name, phone_number)
            `)
            .eq('membership_id', data.winner_membership_id)
            .single();
          if (winnerData) {
            setWinner({
              membership_id: winnerData.membership_id,
              full_name: (winnerData.users as any)?.full_name || 'Unknown',
              phone_number: (winnerData.users as any)?.phone_number || '',
              draw_sequence: winnerData.draw_sequence || 0,
            });
          }
        }

        // Check eligibility
        const { data: membership } = await supabase
          .from('group_memberships')
          .select('*')
          .eq('user_id', user.id)
          .eq('group_id', data.group_id)
          .eq('status', 'ACTIVE')
          .single();
        setIsEligible(!!membership);
      }
    } catch (e) {
      console.error('Error loading draw:', e);
    } finally {
      setIsLoading(false);
    }
  };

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

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return getLanguage() === 'am' ? 'ተይዟል' : 'Scheduled';
      case 'WITNESS_OPEN': return getLanguage() === 'am' ? 'ምስክር ተከፍቷል' : 'Witness Open';
      case 'IN_PROGRESS': return getLanguage() === 'am' ? 'በሂደት ላይ' : 'In Progress';
      case 'COMPLETED': return getLanguage() === 'am' ? 'ተጠናቋል' : 'Completed';
      case 'CANCELLED': return getLanguage() === 'am' ? 'ተሰረርቷል' : 'Cancelled';
      default: return status;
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

  if (isLoading || !draw) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  const StatusIcon = getStatusIcon(draw.status);
  const statusColor = getStatusColor(draw.status);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[0]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getLanguage() === 'am' ? 'የዕጣ ዝርዝር' : 'Draw Detail'}</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Status Card */}
        <View style={styles.statusCard}>
          <View style={[styles.statusIconContainer, { backgroundColor: statusColor + '20' }]}>
            <StatusIcon size={32} color={statusColor} />
          </View>
          <Text style={styles.statusLabel}>{getStatusLabel(draw.status)}</Text>
          <Text style={styles.statusTime}>{formatDateTime(draw.scheduled_at)}</Text>
        </View>

        {/* Pool Info */}
        <View style={styles.poolCard}>
          <View style={styles.poolHeader}>
            <Trophy size={24} color={colors.accent[600]} />
            <Text style={styles.poolHeaderText}>{getLanguage() === 'am' ? 'ጠቅላላ መጠን' : 'Total Pool'}</Text>
          </View>
          <Text style={styles.poolAmount}>{formatCurrency(draw.total_pool_etb || 0)}</Text>
          <View style={styles.poolDetails}>
            <View style={styles.poolDetail}>
              <Text style={styles.poolDetailLabel}>{getLanguage() === 'am' ? 'የMFI መጠን' : 'MFI Reserve'}</Text>
              <Text style={styles.poolDetailValue}>{formatCurrency(draw.mfi_reserve_etb || 0)}</Text>
            </View>
            <View style={styles.poolDetail}>
              <Text style={styles.poolDetailLabel}>{getLanguage() === 'am' ? 'የተጠቃሚ መጠን' : 'Net Payout'}</Text>
              <Text style={styles.poolDetailValue}>{formatCurrency(draw.net_payout_etb || 0)}</Text>
            </View>
          </View>
        </View>

        {/* Winner Section */}
        {draw.status === 'COMPLETED' && winner && (
          <View style={styles.winnerCard}>
            <View style={styles.winnerBanner}>
              <Crown size={28} color={colors.accent[600]} />
              <Text style={styles.winnerBannerText}>
                {getLanguage() === 'am' ? 'አሸናፊ' : 'Winner'}
              </Text>
            </View>
            <View style={styles.winnerInfo}>
              <View style={styles.winnerAvatar}>
                <Text style={styles.winnerAvatarText}>{winner.full_name.charAt(0)}</Text>
              </View>
              <View style={styles.winnerDetails}>
                <Text style={styles.winnerName}>{winner.full_name}</Text>
                <Text style={styles.winnerPhone}>{winner.phone_number}</Text>
              </View>
              <View style={styles.winnerSequenceBadge}>
                <Star size={12} color={colors.accent[600]} />
                <Text style={styles.winnerSequenceText}>#{winner.draw_sequence}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Group Info */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{getLanguage() === 'am' ? 'የቡድን መረጃ' : 'Group Info'}</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'ቡድን' : 'Group'}</Text>
            <Text style={styles.infoValue}>{draw.group_name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'ዑደት' : 'Cycle'}</Text>
            <Text style={styles.infoValue}>{draw.cycle_number}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'ዓይነት' : 'Type'}</Text>
            <Text style={styles.infoValue}>{draw.draw_type}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'የብቁ አባላት' : 'Eligible'}</Text>
            <Text style={styles.infoValue}>{draw.eligible_count || 0}</Text>
          </View>
          {draw.randomness_policy && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'የቀላቀል ስልት' : 'Randomness'}</Text>
              <Text style={styles.infoValue}>{draw.randomness_policy}</Text>
            </View>
          )}
        </View>

        {/* Actions */}
        {(draw.status === 'SCHEDULED' || draw.status === 'WITNESS_OPEN' || draw.status === 'IN_PROGRESS') && isEligible && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.witnessButton}
              onPress={() => router.push(`/witness/${draw.draw_id}`)}
            >
              <Video size={20} color={colors.neutral[0]} />
              <Text style={styles.witnessButtonText}>
                {getLanguage() === 'am' ? 'ምስክር ተቀላቀል' : 'Join Witness Session'}
              </Text>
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
  statusCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[6],
    alignItems: 'center',
    marginBottom: spacing[4],
    ...shadows.md,
  },
  statusIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  statusLabel: {
    fontSize: typography.fontSize['xl'],
    fontWeight: '700',
    color: colors.neutral[900],
    marginBottom: spacing[1],
  },
  statusTime: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  poolCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
    ...shadows.md,
  },
  poolHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[3],
  },
  poolHeaderText: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[600],
    fontWeight: '500',
  },
  poolAmount: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: '700',
    color: colors.primary[600],
    marginBottom: spacing[4],
  },
  poolDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
    paddingTop: spacing[3],
  },
  poolDetail: {
    alignItems: 'center',
  },
  poolDetailLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginBottom: spacing[1],
  },
  poolDetailValue: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  winnerCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
    ...shadows.md,
    borderWidth: 2,
    borderColor: colors.accent[200],
  },
  winnerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    marginBottom: spacing[4],
    paddingBottom: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.accent[100],
  },
  winnerBannerText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.accent[600],
  },
  winnerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  winnerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  winnerAvatarText: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    color: colors.accent[600],
  },
  winnerDetails: {
    flex: 1,
    marginLeft: spacing[3],
  },
  winnerName: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.neutral[900],
  },
  winnerPhone: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[1],
  },
  winnerSequenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent[100],
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.sm,
    gap: spacing[1],
  },
  winnerSequenceText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.accent[700],
  },
  sectionCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  infoLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  infoValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  actions: {
    marginTop: spacing[4],
  },
  witnessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary[600],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
    ...shadows.md,
  },
  witnessButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[0],
  },
});
