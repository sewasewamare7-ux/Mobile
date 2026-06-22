import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency, formatDateTime, formatDate } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft,
  User,
  Building,
  Wallet,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  HelpCircle,
  AlertTriangle,
  Clock,
  MapPin,
  Camera,
  MessageSquare,
  Send,
  ChevronRight,
  Shield,
} from 'lucide-react-native';

interface VerificationDetail {
  submission_id: string;
  user_id: string;
  user_full_name: string;
  user_phone: string;
  user_kyc_level: number;
  group_id: string;
  group_name: string;
  group_type: string;
  cycle_id: string;
  cycle_number: number;
  contribution_amount_etb: number;
  declared_payment_date: string;
  bank_name: string;
  bank_branch: string;
  bank_account_number: string | null;
  transaction_reference: string | null;
  depositor_name: string;
  payment_slip_url: string;
  form_data_json: any;
  member_notes: string | null;
  status: string;
  submitted_at: string;
  hours_pending: number;
  sla_status: 'GREEN' | 'AMBER' | 'RED';
  previous_submissions_count: number;
}

interface ChecklistItem {
  id: string;
  label: string;
  labelAm: string;
  passed: boolean | null;
  notes: string;
}

export default function VerificationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, userRoles } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [detail, setDetail] = useState<VerificationDetail | null>(null);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showClarificationModal, setShowClarificationModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [clarificationRequest, setClarificationRequest] = useState('');
  const [reviewerNotes, setReviewerNotes] = useState('');

  const canReview = userRoles.some(
    (r) => r.role_level <= 6 && r.role_name !== 'AUDITOR'
  );

  useEffect(() => {
    if (id) {
      loadDetail();
    }
  }, [id]);

  const loadDetail = async () => {
    if (!id || !user) return;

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
          bank_account_number,
          transaction_reference,
          depositor_name,
          payment_slip_url,
          form_data_json,
          member_notes,
          status,
          submitted_at,
          users (full_name, phone_number, kyc_level),
          groups (group_id, group_name, group_type),
          cycles (cycle_id, cycle_number)
        `)
        .eq('submission_id', id)
        .single();

      if (error) throw error;

      if (data) {
        const submittedDate = new Date(data.submitted_at);
        const hoursPending = Math.floor(
          (Date.now() - submittedDate.getTime()) / (1000 * 60 * 60)
        );

        let slaStatus: 'GREEN' | 'AMBER' | 'RED' = 'GREEN';
        if (hoursPending >= 48) {
          slaStatus = 'RED';
        } else if (hoursPending >= 24) {
          slaStatus = 'AMBER';
        }

        setDetail({
          submission_id: data.submission_id,
          user_id: data.user_id,
          user_full_name: (data.users as any)?.full_name || 'Unknown',
          user_phone: (data.users as any)?.phone_number || '',
          user_kyc_level: (data.users as any)?.kyc_level || 0,
          group_id: (data.groups as any)?.group_id || '',
          group_name: (data.groups as any)?.group_name || '',
          group_type: (data.groups as any)?.group_type || 'WEEKLY',
          cycle_id: (data.cycles as any)?.cycle_id || '',
          cycle_number: (data.cycles as any)?.cycle_number || 1,
          contribution_amount_etb: data.contribution_amount_etb,
          declared_payment_date: data.declared_payment_date,
          bank_name: data.bank_name,
          bank_branch: data.bank_branch,
          bank_account_number: data.bank_account_number,
          transaction_reference: data.transaction_reference,
          depositor_name: data.depositor_name,
          payment_slip_url: data.payment_slip_url,
          form_data_json: data.form_data_json,
          member_notes: data.member_notes,
          status: data.status,
          submitted_at: data.submitted_at,
          hours_pending: hoursPending,
          sla_status: slaStatus,
          previous_submissions_count: 0,
        });

        // Initialize checklist
        setChecklist([
          {
            id: 'identity',
            label: 'Identity Verification',
            labelAm: 'የመታወቂያ ማረጋገጫ',
            passed: null,
            notes: '',
          },
          {
            id: 'group_match',
            label: 'Group Match',
            labelAm: 'የቡድን መመሳሰል',
            passed: null,
            notes: '',
          },
          {
            id: 'cycle_eligibility',
            label: 'Cycle Eligibility',
            labelAm: 'የዑደት ብቃት',
            passed: null,
            notes: '',
          },
          {
            id: 'amount_match',
            label: 'Amount Match',
            labelAm: 'የመጠን መመሳሰል',
            passed: null,
            notes: '',
          },
          {
            id: 'date_validity',
            label: 'Date Validity',
            labelAm: 'የቀን ትክክለኛነት',
            passed: null,
            notes: '',
          },
          {
            id: 'slip_readability',
            label: 'Slip Readability',
            labelAm: 'የተረጋጊያ ንባብ',
            passed: null,
            notes: '',
          },
          {
            id: 'reference_check',
            label: 'Reference Reasonableness',
            labelAm: 'የማመልክቻ ማረጋገጫ',
            passed: null,
            notes: '',
          },
          {
            id: 'duplicate_check',
            label: 'Duplicate Check',
            labelAm: 'ድጋሚ ማረጋገጫ',
            passed: null,
            notes: '',
          },
          {
            id: 'fraud_signal',
            label: 'Fraud Signal Check',
            labelAm: 'ማጭበብበት ምልክት ማረጋገጫ',
            passed: null,
            notes: '',
          },
          {
            id: 'form_consistency',
            label: 'Form Consistency',
            labelAm: 'የቅጽ ስምንነት',
            passed: null,
            notes: '',
          },
        ]);
      }
    } catch (error) {
      console.error('Error loading detail:', error);
      Alert.alert(t('error'), t('error_generic'));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleChecklistItem = (itemId: string, passed: boolean) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, passed } : item
      )
    );
  };

  const allChecksPassed = checklist.every((item) => item.passed === true);

  const handleApprove = async () => {
    if (!detail || !user) return;

    if (!allChecksPassed) {
      Alert.alert(
        t('error'),
        getLanguage() === 'am'
          ? 'እባክዎ ሁሉንም ማረጋገጫዎች ያረጋግጡ'
          : 'Please complete all verification checks'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      // Update submission status
      const { error } = await supabase
        .from('contribution_submissions')
        .update({
          status: 'APPROVED',
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          reviewer_notes: reviewerNotes || null,
          final_approved_by: user.id,
          approved_at: new Date().toISOString(),
          duplicate_check_passed: true,
          fraud_check_passed: true,
        })
        .eq('submission_id', detail.submission_id);

      if (error) throw error;

      // Create ledger entry
      await supabase.from('contribution_ledger').insert({
        user_id: detail.user_id,
        group_id: detail.group_id,
        cycle_id: detail.cycle_id,
        submission_id: detail.submission_id,
        approved_amount_etb: detail.contribution_amount_etb,
        running_balance_etb: detail.contribution_amount_etb,
        entry_type: 'CONTRIBUTION',
        recorded_by: user.id,
      });

      // Create audit event
      await supabase.from('audit_events').insert({
        event_type: 'CONTRIBUTION_APPROVED',
        entity_type: 'contribution_submission',
        entity_id: detail.submission_id,
        performed_by: user.id,
        source_channel: 'MOBILE',
        event_payload: {
          user_id: detail.user_id,
          group_name: detail.group_name,
          amount: detail.contribution_amount_etb,
          checklist: checklist,
        },
      });

      // Create notification
      await supabase.from('notifications').insert({
        user_id: detail.user_id,
        notification_type: 'CONTRIBUTION_APPROVED',
        channel: 'IN_APP',
        status: 'PENDING',
        subject: getLanguage() === 'am' ? 'መዋጮ ተፈቅዷል' : 'Contribution Approved',
        body_rendered: getLanguage() === 'am'
          ? `የ ${formatCurrency(detail.contribution_amount_etb)} መዋጮዎ ተፈቅዷል።`
          : `Your contribution of ${formatCurrency(detail.contribution_amount_etb)} has been approved.`,
        reference_entity_type: 'contribution_submission',
        reference_entity_id: detail.submission_id,
      });

      Alert.alert(
        t('success'),
        getLanguage() === 'am' ? 'ተሳካ ሁኔታ ተፈቅዷል' : 'Successfully approved',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error approving:', error);
      Alert.alert(t('error'), t('error_generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!detail || !user || !rejectionReason.trim()) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('contribution_submissions')
        .update({
          status: 'REJECTED',
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          reviewer_notes: reviewerNotes || null,
          rejection_reason: rejectionReason,
        })
        .eq('submission_id', detail.submission_id);

      if (error) throw error;

      // Create audit event
      await supabase.from('audit_events').insert({
        event_type: 'CONTRIBUTION_REJECTED',
        entity_type: 'contribution_submission',
        entity_id: detail.submission_id,
        performed_by: user.id,
        source_channel: 'MOBILE',
        event_payload: {
          user_id: detail.user_id,
          group_name: detail.group_name,
          amount: detail.contribution_amount_etb,
          rejection_reason: rejectionReason,
        },
      });

      // Create notification
      await supabase.from('notifications').insert({
        user_id: detail.user_id,
        notification_type: 'CONTRIBUTION_REJECTED',
        channel: 'IN_APP',
        status: 'PENDING',
        subject: getLanguage() === 'am' ? 'መዋጮ ተቀባይነት የለውም' : 'Contribution Rejected',
        body_rendered: rejectionReason,
        reference_entity_type: 'contribution_submission',
        reference_entity_id: detail.submission_id,
      });

      setShowRejectModal(false);
      Alert.alert(
        t('success'),
        getLanguage() === 'am' ? 'ተቀባይነት አላገኘም' : 'Successfully rejected',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error rejecting:', error);
      Alert.alert(t('error'), t('error_generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClarification = async () => {
    if (!detail || !user || !clarificationRequest.trim()) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('contribution_submissions')
        .update({
          status: 'NEEDS_CLARIFICATION',
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          clarification_request: clarificationRequest,
          clarification_due_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        })
        .eq('submission_id', detail.submission_id);

      if (error) throw error;

      // Create notification
      await supabase.from('notifications').insert({
        user_id: detail.user_id,
        notification_type: 'CONTRIBUTION_NEEDS_CLARIFICATION',
        channel: 'IN_APP',
        status: 'PENDING',
        subject: getLanguage() === 'am' ? 'ግልጽ ማድረጊያ ያስፈልጋል' : 'Clarification Needed',
        body_rendered: clarificationRequest,
        reference_entity_type: 'contribution_submission',
        reference_entity_id: detail.submission_id,
      });

      setShowClarificationModal(false);
      Alert.alert(
        t('success'),
        getLanguage() === 'am' ? 'ጥያቄ ተልኳል' : 'Clarification request sent',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error requesting clarification:', error);
      Alert.alert(t('error'), t('error_generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !detail) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            {getLanguage() === 'am' ? 'ማጣሪያ' : 'Verification'}
          </Text>
          <View style={[
            styles.slaBadge,
            detail.sla_status === 'RED' && styles.slaBadgeRed,
            detail.sla_status === 'AMBER' && styles.slaBadgeAmber,
          ]}>
            <Clock size={12} color={
              detail.sla_status === 'RED' ? colors.error[600] :
              detail.sla_status === 'AMBER' ? colors.warning[600] :
              colors.success[600]
            } />
            <Text style={styles.slaText}>
              {detail.hours_pending}h {getLanguage() === 'am' ? 'ዝርዝር' : 'pending'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Member Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'አባል መረጃ' : 'Member Information'}
          </Text>
          <View style={styles.memberCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {detail.user_full_name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.memberDetails}>
              <Text style={styles.memberName}>{detail.user_full_name}</Text>
              <Text style={styles.memberPhone}>{detail.user_phone}</Text>
              <View style={styles.kycBadge}>
                <Shield size={12} color={colors.primary[600]} />
                <Text style={styles.kycText}>
                  KYC {getLanguage() === 'am' ? 'ደረጃ' : 'Level'} {detail.user_kyc_level}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Submission Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'የክፍያ ዝርዝሮች' : 'Payment Details'}
          </Text>
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <User size={18} color={colors.neutral[400]} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>{t('depositor_name')}</Text>
                <Text style={styles.detailValue}>{detail.depositor_name}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Wallet size={18} color={colors.neutral[400]} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>{t('amount')}</Text>
                <Text style={styles.detailValueAmount}>
                  {formatCurrency(detail.contribution_amount_etb)}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Building size={18} color={colors.neutral[400]} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>{t('bank_name')}</Text>
                <Text style={styles.detailValue}>{detail.bank_name}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <MapPin size={18} color={colors.neutral[400]} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>{t('bank_branch')}</Text>
                <Text style={styles.detailValue}>{detail.bank_branch}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Calendar size={18} color={colors.neutral[400]} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>{t('payment_date')}</Text>
                <Text style={styles.detailValue}>{formatDate(detail.declared_payment_date)}</Text>
              </View>
            </View>

            {detail.transaction_reference && (
              <View style={styles.detailRow}>
                <FileText size={18} color={colors.neutral[400]} />
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>
                    {getLanguage() === 'am' ? 'የግብይት ቁጥር' : 'Transaction Ref'}
                  </Text>
                  <Text style={styles.detailValue}>{detail.transaction_reference}</Text>
                </View>
              </View>
            )}

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {getLanguage() === 'am' ? 'ቡድን' : 'Group'}
              </Text>
              <Text style={styles.detailValue}>{detail.group_name}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {getLanguage() === 'am' ? 'ዑደት' : 'Cycle'}
              </Text>
              <Text style={styles.detailValue}>
                {getLanguage() === 'am' ? 'ዑደት' : 'Cycle'} {detail.cycle_number}
              </Text>
            </View>
          </View>
        </View>

        {/* Payment Slip */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'የክፍያ ተረጋጊያ' : 'Payment Slip'}
          </Text>
          <TouchableOpacity style={styles.slipContainer}>
            <Image
              source={{ uri: detail.payment_slip_url }}
              style={styles.slipImage}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {/* Verification Checklist */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'ማረጋገጫ ዝርዝር' : 'Verification Checklist'}
          </Text>
          {checklist.map((item) => (
            <View key={item.id} style={styles.checklistItem}>
              <View style={styles.checklistLabel}>
                <Text style={styles.checklistText}>
                  {getLanguage() === 'am' ? item.labelAm : item.label}
                </Text>
              </View>
              <View style={styles.checklistButtons}>
                <TouchableOpacity
                  style={[
                    styles.checkButton,
                    item.passed === true && styles.checkButtonPass,
                  ]}
                  onPress={() => toggleChecklistItem(item.id, true)}
                >
                  <CheckCircle
                    size={16}
                    color={item.passed === true ? colors.neutral[0] : colors.neutral[400]}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.checkButton,
                    item.passed === false && styles.checkButtonFail,
                  ]}
                  onPress={() => toggleChecklistItem(item.id, false)}
                >
                  <XCircle
                    size={16}
                    color={item.passed === false ? colors.neutral[0] : colors.neutral[400]}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Reviewer Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'ማስታወሻ' : 'Notes'}
          </Text>
          <TextInput
            style={styles.notesInput}
            value={reviewerNotes}
            onChangeText={setReviewerNotes}
            placeholder={getLanguage() === 'am' ? 'ተጨማሪ ማስታወሻ...' : 'Additional notes...'}
            placeholderTextColor={colors.neutral[400]}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Action Buttons */}
        {canReview && ['SUBMITTED', 'UNDER_REVIEW'].includes(detail.status) && (
          <View style={styles.actionSection}>
            <TouchableOpacity
              style={[
                styles.approveButton,
                (!allChecksPassed || isSubmitting) && styles.actionButtonDisabled,
              ]}
              onPress={handleApprove}
              disabled={!allChecksPassed || isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.neutral[0]} />
              ) : (
                <>
                  <CheckCircle size={20} color={colors.neutral[0]} />
                  <Text style={styles.approveButtonText}>{t('approve')}</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.secondaryActions}>
              <TouchableOpacity
                style={[styles.secondaryButton, styles.clarificationButton]}
                onPress={() => setShowClarificationModal(true)}
              >
                <HelpCircle size={18} color={colors.warning[600]} />
                <Text style={styles.clarificationButtonText}>
                  {getLanguage() === 'am' ? 'ጥያቄ' : 'Clarify'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.secondaryButton, styles.rejectButton]}
                onPress={() => setShowRejectModal(true)}
              >
                <XCircle size={18} color={colors.error[600]} />
                <Text style={styles.rejectButtonText}>{t('reject')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Reject Modal */}
      <Modal visible={showRejectModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {getLanguage() === 'am' ? 'ተቀባይነት የለውም' : 'Reject Submission'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {getLanguage() === 'am'
                ? 'የመቀባይነት ምክንያት ያስገቡ'
                : 'Please provide a reason for rejection'}
            </Text>
            <TextInput
              style={styles.modalInput}
              value={rejectionReason}
              onChangeText={setRejectionReason}
              placeholder={getLanguage() === 'am' ? 'ምክንያት...' : 'Reason...'}
              placeholderTextColor={colors.neutral[400]}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowRejectModal(false)}
              >
                <Text style={styles.modalCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirmButton, styles.modalRejectConfirmButton]}
                onPress={handleReject}
                disabled={!rejectionReason.trim() || isSubmitting}
              >
                <Text style={styles.modalConfirmText}>
                  {getLanguage() === 'am' ? 'ተቀባይነት አትግባ' : 'Reject'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Clarification Modal */}
      <Modal visible={showClarificationModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {getLanguage() === 'am' ? 'ግልጽ ማድረግያ ጠይቅ' : 'Request Clarification'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {getLanguage() === 'am'
                ? 'የሚፈልጉትን ግልጽ ማድረጊያ ይግለጹ'
                : 'Specify what clarification is needed'}
            </Text>
            <TextInput
              style={styles.modalInput}
              value={clarificationRequest}
              onChangeText={setClarificationRequest}
              placeholder={getLanguage() === 'am' ? 'ጥያቄ...' : 'Request...'}
              placeholderTextColor={colors.neutral[400]}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowClarificationModal(false)}
              >
                <Text style={styles.modalCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirmButton, styles.modalClarifyButton]}
                onPress={handleClarification}
                disabled={!clarificationRequest.trim() || isSubmitting}
              >
                <Text style={styles.modalConfirmText}>
                  {getLanguage() === 'am' ? 'ላክ' : 'Send'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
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
    marginLeft: spacing[4],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  slaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.sm,
    backgroundColor: colors.success[100],
    gap: spacing[1],
  },
  slaBadgeRed: {
    backgroundColor: colors.error[100],
  },
  slaBadgeAmber: {
    backgroundColor: colors.warning[100],
  },
  slaText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[24],
  },
  section: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0],
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    color: colors.primary[600],
  },
  memberDetails: {
    marginLeft: spacing[3],
    flex: 1,
  },
  memberName: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  memberPhone: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[0.5],
  },
  kycBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing[2],
    gap: spacing[1],
  },
  kycText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    fontWeight: '500',
  },
  detailsCard: {
    backgroundColor: colors.neutral[0],
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    ...shadows.sm,
    gap: spacing[3],
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  detailValue: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[900],
    marginTop: spacing[0.5],
  },
  detailValueAmount: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.primary[600],
    marginTop: spacing[0.5],
  },
  slipContainer: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[2],
    ...shadows.sm,
  },
  slipImage: {
    width: '100%',
    height: 200,
    borderRadius: borderRadius.md,
  },
  checklistItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.neutral[0],
    padding: spacing[3],
    borderRadius: borderRadius.md,
    marginBottom: spacing[2],
    ...shadows.sm,
  },
  checklistLabel: {
    flex: 1,
  },
  checklistText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[700],
  },
  checklistButtons: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  checkButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkButtonPass: {
    backgroundColor: colors.success[500],
  },
  checkButtonFail: {
    backgroundColor: colors.error[500],
  },
  notesInput: {
    backgroundColor: colors.neutral[0],
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    minHeight: 80,
    fontSize: typography.fontSize.base,
    color: colors.neutral[900],
    textAlignVertical: 'top',
  },
  actionSection: {
    marginTop: spacing[4],
    gap: spacing[3],
  },
  approveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.success[600],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
    ...shadows.md,
  },
  actionButtonDisabled: {
    backgroundColor: colors.neutral[300],
  },
  approveButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
  },
  clarificationButton: {
    backgroundColor: colors.warning[50],
    borderWidth: 1,
    borderColor: colors.warning[300],
  },
  clarificationButtonText: {
    color: colors.warning[700],
    fontSize: typography.fontSize.base,
    fontWeight: '500',
  },
  rejectButton: {
    backgroundColor: colors.error[50],
    borderWidth: 1,
    borderColor: colors.error[300],
  },
  rejectButtonText: {
    color: colors.error[700],
    fontSize: typography.fontSize.base,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[4],
  },
  modalContent: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[5],
    width: '100%',
    maxWidth: 400,
    gap: spacing[3],
  },
  modalTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  modalSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  modalInput: {
    backgroundColor: colors.neutral[50],
    padding: spacing[3],
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    minHeight: 100,
    fontSize: typography.fontSize.base,
    color: colors.neutral[900],
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing[3],
    marginTop: spacing[2],
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    backgroundColor: colors.neutral[100],
    alignItems: 'center',
  },
  modalCancelText: {
    color: colors.neutral[600],
    fontSize: typography.fontSize.base,
    fontWeight: '500',
  },
  modalConfirmButton: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  modalRejectConfirmButton: {
    backgroundColor: colors.error[600],
  },
  modalClarifyButton: {
    backgroundColor: colors.warning[600],
  },
  modalConfirmText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.base,
    fontWeight: '600',
  },
});
