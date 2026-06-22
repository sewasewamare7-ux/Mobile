import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Modal,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage, formatCurrency, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft, Trophy, Calendar, Clock, Users, PlayCircle, CheckCircle, XCircle, Video, Shield, Radio, Crown, Star, AlertTriangle,
} from 'lucide-react-native';

interface DrawDetail {
  draw_id: string; group_id: string; cycle_id: string; draw_type: string; status: string;
  scheduled_at: string; started_at: string | null; completed_at: string | null;
  eligible_count: number | null; total_pool_etb: number | null; mfi_reserve_etb: number | null;
  net_payout_etb: number | null; winner_membership_id: string | null; randomness_policy: string | null;
  draw_seed: string | null; witness_session_id: string | null; group_name: string; cycle_number: number;
}

export default function AdminDrawDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, userRoles } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [draw, setDraw] = useState<DrawDetail | null>(null);
  const [eligiblePool, setEligiblePool] = useState<any[]>([]);
  const [winnerInfo, setWinnerInfo] = useState<any>(null);
  const [showExecuteModal, setShowExecuteModal] = useState(false);
  const [showWitnessModal, setShowWitnessModal] = useState(false);
  const canExecuteDraw = userRoles.some((r) => r.role_level <= 5 || r.role_name === 'GROUP_ADMIN');
  const canSchedule = userRoles.some((r) => r.role_level <= 5);

  useEffect(() => { if (id) loadDraw(); }, [id]);

  const loadDraw = async () => {
    if (!id || !user) return;
    setIsLoading(true);
    try {
      const { data } = await supabase.from('draw_sessions').select(`*, groups (group_name), cycles (cycle_number)`).eq('draw_id', id).single();
      if (data) {
        const processed = { ...data, group_name: data.groups?.group_name || 'Unknown', cycle_number: data.cycles?.cycle_number || 1 };
        setDraw(processed as DrawDetail);
        const { data: pool } = await supabase.from('draw_eligible_pool').select(`*, group_memberships (users (full_name))`).eq('draw_id', id);
        if (pool) setEligiblePool(pool);
        if (data.winner_membership_id) {
          const { data: w } = await supabase.from('group_memberships').select(`*, users (full_name, phone_number)`).eq('membership_id', data.winner_membership_id).single();
          if (w) setWinnerInfo({ full_name: w.users?.full_name || 'Unknown', phone_number: w.users?.phone_number || '', draw_sequence: w.draw_sequence });
        }
      }
    } catch (e) { console.error('Error loading draw:', e); }
    finally { setIsLoading(false); }
  };

  const handleOpenWitness = async () => {
    if (!draw || !user) return;
    try {
      const { data: ws } = await supabase.from('witness_sessions').select('*').eq('draw_id', draw.draw_id).single();
      if (!ws) {
        await supabase.from('witness_sessions').insert({
          draw_id: draw.draw_id, group_id: draw.group_id, cycle_id: draw.cycle_id,
          status: 'INVITATIONS_SENT', countdown_duration_minutes: 10, created_by: user.id,
        });
      } else {
        await supabase.from('witness_sessions').update({ status: 'INVITATIONS_SENT', updated_at: new Date().toISOString() }).eq('session_id', ws.session_id);
      }
      await supabase.from('draw_sessions').update({ status: 'WITNESS_OPEN', updated_at: new Date().toISOString() }).eq('draw_id', draw.draw_id);
      Alert.alert('Success', 'Witness session opened');
      loadDraw();
    } catch (e) { Alert.alert('Error', 'Failed to open witness'); }
  };

  const handleStartCountdown = async () => {
    if (!draw || !user) return;
    try {
      const { data: ws } = await supabase.from('witness_sessions').select('*').eq('draw_id', draw.draw_id).single();
      if (ws) {
        const endTime = new Date(Date.now() + 10 * 60 * 1000);
        await supabase.from('witness_sessions').update({
          status: 'COUNTDOWN', countdown_started_at: new Date().toISOString(), countdown_ends_at: endTime.toISOString(), updated_at: new Date().toISOString(),
        }).eq('session_id', ws.session_id);
      }
      Alert.alert('Success', 'Countdown started');
      loadDraw();
    } catch (e) { Alert.alert('Error', 'Failed to start countdown'); }
  };

  const handleExecuteDraw = async () => {
    if (!draw || !user) return;
    try {
      if (eligiblePool.length === 0) { Alert.alert('Error', 'No eligible members'); return; }
      const winner = eligiblePool[Math.floor(Math.random() * eligiblePool.length)];
      await supabase.from('draw_sessions').update({
        status: 'COMPLETED', completed_at: new Date().toISOString(), winner_membership_id: winner.membership_id,
        net_payout_etb: draw.total_pool_etb || 0, updated_at: new Date().toISOString(),
      }).eq('draw_id', draw.draw_id);
      await supabase.from('group_memberships').update({ has_received_draw: true, draw_received_at: new Date().toISOString() }).eq('membership_id', winner.membership_id);
      await supabase.from('audit_events').insert({
        event_type: 'DRAW_EXECUTED', entity_type: 'draw_session', entity_id: draw.draw_id,
        performed_by: user.id, source_channel: 'WEB', event_payload: { winner_membership_id: winner.membership_id },
      });
      Alert.alert('Success', 'Draw executed');
      setShowExecuteModal(false);
      loadDraw();
    } catch (e) { Alert.alert('Error', 'Failed to execute draw'); }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return colors.primary[600]; case 'WITNESS_OPEN': return colors.secondary[600]; case 'IN_PROGRESS': return colors.warning[600];
      case 'COMPLETED': return colors.success[600]; case 'CANCELLED': return colors.error[600]; default: return colors.neutral[500];
    }
  };
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'Scheduled'; case 'WITNESS_OPEN': return 'Witness Open'; case 'IN_PROGRESS': return 'In Progress'; case 'COMPLETED': return 'Completed'; case 'CANCELLED': return 'Cancelled'; default: return status;
    }
  };

  if (isLoading || !draw) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={colors.primary[600]} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}><ChevronLeft size={24} color={colors.neutral[700]} /></TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{getLanguage() === 'am' ? 'የዕጣ ዝርዝር' : 'Draw Detail'}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(draw.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(draw.status) }]}>{getStatusLabel(draw.status)}</Text>
          </View>
        </View>
        <View style={styles.headerRight} />
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.poolCard}>
          <View style={styles.poolHeader}><Trophy size={24} color={colors.accent[600]} /><Text style={styles.poolHeaderText}>Total Pool</Text></View>
          <Text style={styles.poolAmount}>{formatCurrency(draw.total_pool_etb || 0)}</Text>
          <View style={styles.poolDetails}>
            <View style={styles.poolDetail}><Text style={styles.poolDetailLabel}>Net Payout</Text><Text style={styles.poolDetailValue}>{formatCurrency(draw.net_payout_etb || 0)}</Text></View>
            <View style={styles.poolDetail}><Text style={styles.poolDetailLabel}>Eligible</Text><Text style={styles.poolDetailValue}>{draw.eligible_count || 0}</Text></View>
          </View>
        </View>
        {draw.status === 'COMPLETED' && winnerInfo && (
          <View style={styles.winnerCard}>
            <View style={styles.winnerBanner}><Crown size={28} color={colors.accent[600]} /><Text style={styles.winnerBannerText}>Winner</Text></View>
            <View style={styles.winnerInfo}>
              <View style={styles.winnerAvatar}><Text style={styles.winnerAvatarText}>{winnerInfo.full_name.charAt(0)}</Text></View>
              <View style={styles.winnerDetails}>
                <Text style={styles.winnerName}>{winnerInfo.full_name}</Text>
                <Text style={styles.winnerPhone}>{winnerInfo.phone_number}</Text>
              </View>
              <View style={styles.winnerSequenceBadge}><Star size={12} color={colors.accent[600]} /><Text style={styles.winnerSequenceText}>#{winnerInfo.draw_sequence}</Text></View>
            </View>
          </View>
        )}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Draw Info</Text>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Group</Text><Text style={styles.infoValue}>{draw.group_name}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Cycle</Text><Text style={styles.infoValue}>{draw.cycle_number}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Type</Text><Text style={styles.infoValue}>{draw.draw_type}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>Scheduled</Text><Text style={styles.infoValue}>{formatDateTime(draw.scheduled_at)}</Text></View>
        </View>
        {/* Eligible Pool */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Eligible Members ({eligiblePool.length})</Text>
          {eligiblePool.map((m) => (
            <View key={m.pool_entry_id} style={styles.poolMemberRow}>
              <Text style={styles.poolMemberName}>{m.group_memberships?.users?.full_name || 'Unknown'}</Text>
              {m.inclusion_reason && <Text style={styles.poolMemberReason}>{m.inclusion_reason}</Text>}
            </View>
          ))}
        </View>
        {/* Admin Actions */}
        {canExecuteDraw && (
          <View style={styles.actionsCard}>
            <Text style={styles.sectionTitle}>Admin Actions</Text>
            {draw.status === 'SCHEDULED' && (
              <TouchableOpacity style={styles.actionButton} onPress={handleOpenWitness}>
                <Video size={20} color={colors.neutral[0]} /><Text style={styles.actionButtonText}>Open Witness Session</Text>
              </TouchableOpacity>
            )}
            {draw.status === 'WITNESS_OPEN' && (
              <TouchableOpacity style={styles.actionButton} onPress={handleStartCountdown}>
                <Radio size={20} color={colors.neutral[0]} /><Text style={styles.actionButtonText}>Start Countdown</Text>
              </TouchableOpacity>
            )}
            {(draw.status === 'IN_PROGRESS' || draw.status === 'WITNESS_OPEN') && (
              <TouchableOpacity style={[styles.actionButton, { backgroundColor: colors.accent[600] }]} onPress={() => setShowExecuteModal(true)}>
                <PlayCircle size={20} color={colors.neutral[0]} /><Text style={styles.actionButtonText}>Execute Draw</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
      <Modal visible={showExecuteModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Execute Draw</Text>
            <Text style={styles.modalSubtitle}>This will randomly select a winner from {eligiblePool.length} eligible members.</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setShowExecuteModal(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.modalConfirmButton, { backgroundColor: colors.accent[600] }]} onPress={handleExecuteDraw}>
                <Text style={styles.modalConfirmText}>Execute</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral[50] },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.neutral[50] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing[4], paddingTop: spacing[6], paddingBottom: spacing[4], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.neutral[100], justifyContent: 'center', alignItems: 'center' },
  headerContent: { flex: 1, marginLeft: spacing[3] },
  headerTitle: { fontSize: typography.fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
  statusBadge: { paddingVertical: spacing[1], paddingHorizontal: spacing[2], borderRadius: borderRadius.sm, alignSelf: 'flex-start', marginTop: spacing[1] },
  statusText: { fontSize: typography.fontSize.xs, fontWeight: '600' },
  headerRight: { width: 40 },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing[4], paddingBottom: spacing[8] },
  poolCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[4], ...shadows.md },
  poolHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[3] },
  poolHeaderText: { fontSize: typography.fontSize.base, color: colors.neutral[600], fontWeight: '500' },
  poolAmount: { fontSize: typography.fontSize['3xl'], fontWeight: '700', color: colors.primary[600], marginBottom: spacing[4] },
  poolDetails: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.neutral[100], paddingTop: spacing[3] },
  poolDetail: { alignItems: 'center' },
  poolDetailLabel: { fontSize: typography.fontSize.sm, color: colors.neutral[500], marginBottom: spacing[1] },
  poolDetailValue: { fontSize: typography.fontSize.md, fontWeight: '600', color: colors.neutral[900] },
  winnerCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[4], ...shadows.md, borderWidth: 2, borderColor: colors.accent[200] },
  winnerBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[2], marginBottom: spacing[4], paddingBottom: spacing[3], borderBottomWidth: 1, borderBottomColor: colors.accent[100] },
  winnerBannerText: { fontSize: typography.fontSize.lg, fontWeight: '700', color: colors.accent[600] },
  winnerInfo: { flexDirection: 'row', alignItems: 'center' },
  winnerAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accent[100], justifyContent: 'center', alignItems: 'center' },
  winnerAvatarText: { fontSize: typography.fontSize['2xl'], fontWeight: '700', color: colors.accent[600] },
  winnerDetails: { flex: 1, marginLeft: spacing[3] },
  winnerName: { fontSize: typography.fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
  winnerPhone: { fontSize: typography.fontSize.sm, color: colors.neutral[500], marginTop: spacing[1] },
  winnerSequenceBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accent[100], paddingVertical: spacing[1], paddingHorizontal: spacing[3], borderRadius: borderRadius.sm, gap: spacing[1] },
  winnerSequenceText: { fontSize: typography.fontSize.sm, fontWeight: '600', color: colors.accent[700] },
  sectionCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[4], ...shadows.sm },
  sectionTitle: { fontSize: typography.fontSize.base, fontWeight: '600', color: colors.neutral[900], marginBottom: spacing[3] },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  infoLabel: { fontSize: typography.fontSize.sm, color: colors.neutral[500] },
  infoValue: { fontSize: typography.fontSize.sm, fontWeight: '600', color: colors.neutral[900] },
  poolMemberRow: { paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  poolMemberName: { fontSize: typography.fontSize.sm, color: colors.neutral[900], fontWeight: '500' },
  poolMemberReason: { fontSize: typography.fontSize.xs, color: colors.neutral[500], marginTop: spacing[0.5] },
  actionsCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[4], ...shadows.sm, gap: spacing[3] },
  actionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary[600], paddingVertical: spacing[3], borderRadius: borderRadius.lg, gap: spacing[2], ...shadows.md },
  actionButtonText: { fontSize: typography.fontSize.base, fontWeight: '600', color: colors.neutral[0] },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
  modalContent: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[5], width: '100%', maxWidth: 400, gap: spacing[3] },
  modalTitle: { fontSize: typography.fontSize.lg, fontWeight: '600', color: colors.neutral[900] },
  modalSubtitle: { fontSize: typography.fontSize.sm, color: colors.neutral[500] },
  modalButtons: { flexDirection: 'row', gap: spacing[3], marginTop: spacing[2] },
  modalCancelButton: { flex: 1, paddingVertical: spacing[3], borderRadius: borderRadius.md, backgroundColor: colors.neutral[100], alignItems: 'center' },
  modalCancelText: { color: colors.neutral[600], fontSize: typography.fontSize.base, fontWeight: '500' },
  modalConfirmButton: { flex: 1, paddingVertical: spacing[3], borderRadius: borderRadius.md, alignItems: 'center' },
  modalConfirmText: { color: colors.neutral[0], fontSize: typography.fontSize.base, fontWeight: '600' },
});
