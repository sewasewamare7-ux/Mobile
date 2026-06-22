import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Switch,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage, formatCurrency } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft, Users, Wallet, Calendar, Clock, Shield, CheckCircle, XCircle, Edit, Save,
} from 'lucide-react-native';

interface GroupDetail {
  group_id: string;
  group_name: string;
  group_type: 'WEEKLY' | 'MONTHLY';
  contribution_amount_etb: number;
  member_capacity: number;
  draw_day_of_week: number | null;
  draw_day_of_month: number | null;
  draw_time_eat: string;
  seleme_enabled: boolean;
  co_guarantor_required: boolean;
  co_guarantor_min_count: number;
  collateral_threshold_etb: number | null;
  dagna_enabled: boolean;
  status: string;
}

interface Member {
  membership_id: string;
  user_id: string;
  full_name: string;
  phone_number: string;
  status: string;
  has_received_draw: boolean;
  joined_at: string;
}

export default function AdminGroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editedGroup, setEditedGroup] = useState<Partial<GroupDetail>>({});

  useEffect(() => { if (id) loadGroup(); }, [id]);

  const loadGroup = async () => {
    if (!id || !user) return;
    setIsLoading(true);
    try {
      const { data: groupData } = await supabase.from('groups').select('*').eq('group_id', id).single();
      if (groupData) {
        setGroup(groupData as GroupDetail);
        setEditedGroup(groupData);
      }
      const { data: membersData } = await supabase
        .from('group_memberships')
        .select(`membership_id, user_id, status, has_received_draw, joined_at, users (full_name, phone_number)`)
        .eq('group_id', id);
      if (membersData) {
        setMembers(membersData.map((m: any) => ({
          membership_id: m.membership_id,
          user_id: m.user_id,
          full_name: m.users?.full_name || 'Unknown',
          phone_number: m.users?.phone_number || '',
          status: m.status,
          has_received_draw: m.has_received_draw,
          joined_at: m.joined_at,
        })));
      }
    } catch (e) { console.error('Error loading group:', e); }
    finally { setIsLoading(false); }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!id || !user) return;
    try {
      const { error } = await supabase.from('groups').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('group_id', id);
      if (error) throw error;
      Alert.alert('Success', `Group status updated to ${newStatus}`);
      loadGroup();
    } catch (e) { Alert.alert('Error', 'Failed to update status'); }
  };

  const handleSave = async () => {
    if (!id || !user) return;
    try {
      const { error } = await supabase.from('groups').update(editedGroup).eq('group_id', id);
      if (error) throw error;
      Alert.alert('Success', 'Group updated');
      setIsEditing(false);
      loadGroup();
    } catch (e) { Alert.alert('Error', 'Failed to update'); }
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

  if (isLoading || !group) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={colors.primary[600]} /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{group.group_name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(group.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(group.status) }]}>{group.status}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={() => isEditing ? handleSave() : setIsEditing(true)}>
          {isEditing ? <Save size={20} color={colors.primary[600]} /> : <Edit size={20} color={colors.primary[600]} />}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>{getLanguage() === 'am' ? 'የቡድን መረጃ' : 'Group Information'}</Text>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'ዓይነት' : 'Type'}</Text><Text style={styles.infoValue}>{group.group_type}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'መጠን' : 'Amount'}</Text><Text style={styles.infoValue}>{formatCurrency(group.contribution_amount_etb)}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'አባላት' : 'Members'}</Text><Text style={styles.infoValue}>{members.filter(m => m.status === 'ACTIVE').length} / {group.member_capacity}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'የሳምንት ቀን' : 'Draw Day'}</Text>
            <Text style={styles.infoValue}>{group.group_type === 'WEEKLY' ? group.draw_day_of_week : group.draw_day_of_month}</Text>
          </View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'ሰዓት' : 'Time'}</Text><Text style={styles.infoValue}>{group.draw_time_eat}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>{getLanguage() === 'am' ? 'Co-Guarantor' : 'Co-Guarantor'}</Text>
            <Text style={styles.infoValue}>{group.co_guarantor_required ? `Required (${group.co_guarantor_min_count})` : 'Not required'}</Text>
          </View>
        </View>

        {/* Status Actions */}
        <View style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>{getLanguage() === 'am' ? 'ሁኔታ ያዘምኑ' : 'Update Status'}</Text>
          <View style={styles.statusButtons}>
            {['ACTIVE', 'SUSPENDED', 'CLOSED'].map((status) => (
              <TouchableOpacity
                key={status}
                style={[styles.statusBtn, group.status === status && styles.statusBtnActive]}
                onPress={() => handleUpdateStatus(status)}
                disabled={group.status === status}
              >
                <Text style={[styles.statusBtnText, group.status === status && styles.statusBtnTextActive]}>{status}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Members */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{getLanguage() === 'am' ? 'አባላት' : 'Members'}</Text>
          {members.map((member) => (
            <View key={member.membership_id} style={styles.memberRow}>
              <View style={styles.memberAvatar}><Text style={styles.memberAvatarText}>{member.full_name.charAt(0)}</Text></View>
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.full_name}</Text>
                <Text style={styles.memberPhone}>{member.phone_number}</Text>
              </View>
              <View style={styles.memberBadges}>
                {member.has_received_draw && <View style={styles.memberBadge}><CheckCircle size={12} color={colors.success[600]} /></View>}
                <View style={[styles.statusBadge, { backgroundColor: member.status === 'ACTIVE' ? colors.success[100] : colors.warning[100] }]}>
                  <Text style={[styles.statusText, { color: member.status === 'ACTIVE' ? colors.success[700] : colors.warning[700] }]}>{member.status}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral[50] },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.neutral[50] },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing[4], paddingTop: spacing[6], paddingBottom: spacing[4],
    backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200],
  },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.neutral[100], justifyContent: 'center', alignItems: 'center' },
  headerContent: { flex: 1, marginLeft: spacing[3] },
  headerTitle: { fontSize: typography.fontSize.lg, fontWeight: '700', color: colors.neutral[900] },
  statusBadge: { paddingVertical: spacing[1], paddingHorizontal: spacing[2], borderRadius: borderRadius.sm, alignSelf: 'flex-start', marginTop: spacing[1] },
  statusText: { fontSize: typography.fontSize.xs, fontWeight: '600' },
  editButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[50], justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing[4], paddingBottom: spacing[8] },
  infoCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[4], ...shadows.sm },
  sectionTitle: { fontSize: typography.fontSize.base, fontWeight: '600', color: colors.neutral[900], marginBottom: spacing[3] },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing[2], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  infoLabel: { fontSize: typography.fontSize.sm, color: colors.neutral[500] },
  infoValue: { fontSize: typography.fontSize.sm, fontWeight: '600', color: colors.neutral[900] },
  actionsCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[4], ...shadows.sm },
  statusButtons: { flexDirection: 'row', gap: spacing[2] },
  statusBtn: { flex: 1, paddingVertical: spacing[2], borderRadius: borderRadius.md, backgroundColor: colors.neutral[100], alignItems: 'center' },
  statusBtnActive: { backgroundColor: colors.primary[600] },
  statusBtnText: { fontSize: typography.fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
  statusBtnTextActive: { color: colors.neutral[0], fontWeight: '600' },
  sectionCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], marginBottom: spacing[4], ...shadows.sm },
  memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[3], borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  memberAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[100], justifyContent: 'center', alignItems: 'center' },
  memberAvatarText: { fontSize: typography.fontSize.lg, fontWeight: '700', color: colors.primary[600] },
  memberInfo: { flex: 1, marginLeft: spacing[3] },
  memberName: { fontSize: typography.fontSize.base, fontWeight: '600', color: colors.neutral[900] },
  memberPhone: { fontSize: typography.fontSize.sm, color: colors.neutral[500] },
  memberBadges: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  memberBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.success[100], justifyContent: 'center', alignItems: 'center' },
});
