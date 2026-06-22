import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, TextInput, Alert, Modal,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft, FileText, Plus, Shield, CheckCircle, XCircle, Clock, AlertTriangle, Edit, Save, ChevronRight,
} from 'lucide-react-native';

interface Rule {
  rule_id: string;
  rule_name: string;
  rule_category: string;
  version: string;
  status: string;
  description: string;
  authored_by: string;
  author_name: string;
  approved_by: string | null;
  approver_name: string | null;
  effective_date: string | null;
  phase_scope: number[];
  parameter_keys: string[];
  is_emergency_change: boolean;
  created_at: string;
}

export default function RulesScreen() {
  const { user, userRoles } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rules, setRules] = useState<Rule[]>([]);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'DRAFT' | 'APPROVED' | 'PUBLISHED' | 'ACTIVE'>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRule, setNewRule] = useState({ rule_name: '', rule_category: '', description: '', version: '1.0' });
  const canCreateRule = userRoles.some((r) => r.role_level <= 1 || r.role_name === 'SYSADMIN');
  const canApproveRule = userRoles.some((r) => r.role_level <= 2);

  const loadRules = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('rules')
        .select(`*, users!rules_authored_by_fkey (full_name), approver:users!rules_approved_by_fkey (full_name)`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      const processed = (data || []).map((r: any) => ({
        rule_id: r.rule_id,
        rule_name: r.rule_name,
        rule_category: r.rule_category,
        version: r.version,
        status: r.status,
        description: r.description,
        authored_by: r.authored_by,
        author_name: r.users?.full_name || 'Unknown',
        approved_by: r.approved_by,
        approver_name: r.approver?.full_name || null,
        effective_date: r.effective_date,
        phase_scope: r.phase_scope || [],
        parameter_keys: r.parameter_keys || [],
        is_emergency_change: r.is_emergency_change,
        created_at: r.created_at,
      }));
      setRules(processed);
    } catch (error) {
      console.error('Error loading rules:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { loadRules(); }, [loadRules]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await loadRules(); setRefreshing(false); }, [loadRules]);

  const handleCreateRule = async () => {
    if (!user || !newRule.rule_name.trim() || !newRule.description.trim()) return;
    try {
      const { error } = await supabase.from('rules').insert({
        rule_name: newRule.rule_name,
        rule_category: newRule.rule_category || 'GENERAL',
        version: newRule.version,
        status: 'DRAFT',
        description: newRule.description,
        authored_by: user.id,
        phase_scope: [1],
      });
      if (error) throw error;
      Alert.alert('Success', 'Rule created');
      setShowCreateModal(false);
      setNewRule({ rule_name: '', rule_category: '', description: '', version: '1.0' });
      loadRules();
    } catch (e) { Alert.alert('Error', 'Failed to create rule'); }
  };

  const handleApproveRule = async (ruleId: string) => {
    if (!user) return;
    try {
      const { error } = await supabase.from('rules').update({
        status: 'APPROVED', approved_by: user.id, approved_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }).eq('rule_id', ruleId);
      if (error) throw error;
      Alert.alert('Success', 'Rule approved');
      loadRules();
    } catch (e) { Alert.alert('Error', 'Failed to approve'); }
  };

  const handlePublishRule = async (ruleId: string) => {
    if (!user) return;
    try {
      const { error } = await supabase.from('rules').update({
        status: 'PUBLISHED', effective_date: new Date().toISOString(), updated_at: new Date().toISOString(),
      }).eq('rule_id', ruleId);
      if (error) throw error;
      Alert.alert('Success', 'Rule published');
      loadRules();
    } catch (e) { Alert.alert('Error', 'Failed to publish'); }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DRAFT': return colors.neutral[500];
      case 'APPROVED': return colors.success[600];
      case 'PUBLISHED': return colors.primary[600];
      case 'ACTIVE': return colors.secondary[600];
      case 'ARCHIVED': return colors.error[600];
      default: return colors.neutral[500];
    }
  };

  const filteredRules = rules.filter((r) => {
    if (activeFilter === 'ALL') return true;
    return r.status === activeFilter;
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{getLanguage() === 'am' ? 'ህጎች' : 'Rules'}</Text>
          <Text style={styles.headerSubtitle}>{rules.length} {getLanguage() === 'am' ? 'ህጎች' : 'rules'}</Text>
        </View>
        {canCreateRule && (
          <TouchableOpacity style={styles.createButton} onPress={() => setShowCreateModal(true)}>
            <Plus size={20} color={colors.neutral[0]} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.filterContainer}>
        {(['ALL', 'DRAFT', 'APPROVED', 'PUBLISHED', 'ACTIVE'] as const).map((filter) => (
          <TouchableOpacity key={filter} style={[styles.filterButton, activeFilter === filter && styles.filterButtonActive]} onPress={() => setActiveFilter(filter)}>
            <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>{filter}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {filteredRules.map((rule) => (
          <View key={rule.rule_id} style={styles.ruleCard}>
            <View style={styles.ruleHeader}>
              <View style={[styles.ruleIcon, { backgroundColor: getStatusColor(rule.status) + '20' }]}>
                <FileText size={18} color={getStatusColor(rule.status)} />
              </View>
              <View style={styles.ruleInfo}>
                <Text style={styles.ruleName}>{rule.rule_name}</Text>
                <Text style={styles.ruleCategory}>{rule.rule_category} v{rule.version}</Text>
              </View>
              <View style={[styles.ruleStatusBadge, { backgroundColor: getStatusColor(rule.status) + '20' }]}>
                <Text style={[styles.ruleStatusText, { color: getStatusColor(rule.status) }]}>{rule.status}</Text>
              </View>
            </View>
            <Text style={styles.ruleDescription} numberOfLines={2}>{rule.description}</Text>
            <View style={styles.ruleFooter}>
              <Text style={styles.ruleAuthor}>By {rule.author_name}</Text>
              <Text style={styles.ruleDate}>{formatDateTime(rule.created_at)}</Text>
            </View>
            {rule.status === 'DRAFT' && canApproveRule && (
              <TouchableOpacity style={styles.actionRow} onPress={() => handleApproveRule(rule.rule_id)}>
                <CheckCircle size={16} color={colors.success[600]} />
                <Text style={styles.actionText}>Approve Rule</Text>
              </TouchableOpacity>
            )}
            {rule.status === 'APPROVED' && canCreateRule && (
              <TouchableOpacity style={styles.actionRow} onPress={() => handlePublishRule(rule.rule_id)}>
                <Shield size={16} color={colors.primary[600]} />
                <Text style={styles.actionText}>Publish Rule</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
        {filteredRules.length === 0 && !isLoading && (
          <View style={styles.emptyState}>
            <FileText size={48} color={colors.neutral[300]} />
            <Text style={styles.emptyStateText}>No rules found</Text>
          </View>
        )}
      </ScrollView>
      <Modal visible={showCreateModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New Rule</Text>
            <TextInput style={styles.modalInput} placeholder="Rule Name" value={newRule.rule_name} onChangeText={(t) => setNewRule({ ...newRule, rule_name: t })} />
            <TextInput style={styles.modalInput} placeholder="Category" value={newRule.rule_category} onChangeText={(t) => setNewRule({ ...newRule, rule_category: t })} />
            <TextInput style={[styles.modalInput, { minHeight: 100, textAlignVertical: 'top' }]} placeholder="Description" value={newRule.description} onChangeText={(t) => setNewRule({ ...newRule, description: t })} multiline numberOfLines={4} />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setShowCreateModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmButton} onPress={handleCreateRule}>
                <Text style={styles.modalConfirmText}>Create</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing[4], paddingTop: spacing[6], paddingBottom: spacing[4], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200] },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.neutral[100], justifyContent: 'center', alignItems: 'center' },
  headerContent: { flex: 1, marginLeft: spacing[3] },
  headerTitle: { fontSize: typography.fontSize['2xl'], fontWeight: '700', color: colors.neutral[900] },
  headerSubtitle: { fontSize: typography.fontSize.sm, color: colors.neutral[500], marginTop: spacing[1] },
  createButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[600], justifyContent: 'center', alignItems: 'center' },
  filterContainer: { flexDirection: 'row', paddingHorizontal: spacing[4], paddingVertical: spacing[2], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200], gap: spacing[2] },
  filterButton: { paddingVertical: spacing[1.5], paddingHorizontal: spacing[3], borderRadius: borderRadius.full, backgroundColor: colors.neutral[100] },
  filterButtonActive: { backgroundColor: colors.primary[600] },
  filterText: { fontSize: typography.fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
  filterTextActive: { color: colors.neutral[0], fontWeight: '600' },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing[4], paddingBottom: spacing[8] },
  ruleCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[3], ...shadows.sm },
  ruleHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing[3] },
  ruleIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: spacing[3] },
  ruleInfo: { flex: 1 },
  ruleName: { fontSize: typography.fontSize.base, fontWeight: '600', color: colors.neutral[900] },
  ruleCategory: { fontSize: typography.fontSize.sm, color: colors.neutral[500], marginTop: spacing[0.5] },
  ruleStatusBadge: { paddingVertical: spacing[1], paddingHorizontal: spacing[2], borderRadius: borderRadius.sm },
  ruleStatusText: { fontSize: typography.fontSize.xs, fontWeight: '600' },
  ruleDescription: { fontSize: typography.fontSize.sm, color: colors.neutral[600], marginBottom: spacing[3], lineHeight: 20 },
  ruleFooter: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing[3], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
  ruleAuthor: { fontSize: typography.fontSize.xs, color: colors.neutral[500] },
  ruleDate: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginTop: spacing[3], paddingTop: spacing[3], borderTopWidth: 1, borderTopColor: colors.neutral[100] },
  actionText: { fontSize: typography.fontSize.sm, color: colors.primary[600], fontWeight: '600' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: spacing[12] },
  emptyStateText: { fontSize: typography.fontSize.lg, color: colors.neutral[500], marginTop: spacing[4] },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: spacing[4] },
  modalContent: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[5], width: '100%', maxWidth: 400, gap: spacing[3] },
  modalTitle: { fontSize: typography.fontSize.lg, fontWeight: '600', color: colors.neutral[900] },
  modalInput: { backgroundColor: colors.neutral[50], padding: spacing[3], borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.neutral[200], fontSize: typography.fontSize.base, color: colors.neutral[900] },
  modalButtons: { flexDirection: 'row', gap: spacing[3], marginTop: spacing[2] },
  modalCancelButton: { flex: 1, paddingVertical: spacing[3], borderRadius: borderRadius.md, backgroundColor: colors.neutral[100], alignItems: 'center' },
  modalCancelText: { color: colors.neutral[600], fontSize: typography.fontSize.base, fontWeight: '500' },
  modalConfirmButton: { flex: 1, paddingVertical: spacing[3], borderRadius: borderRadius.md, backgroundColor: colors.primary[600], alignItems: 'center' },
  modalConfirmText: { color: colors.neutral[0], fontSize: typography.fontSize.base, fontWeight: '600' },
});
