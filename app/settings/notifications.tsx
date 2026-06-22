import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft, Bell, MessageSquare, Mail, Smartphone, Volume2, Clock, CheckCircle, XCircle,
} from 'lucide-react-native';

interface NotificationSetting {
  id: string;
  type: string;
  label: string;
  labelAm: string;
  inApp: boolean;
  sms: boolean;
  email: boolean;
  push: boolean;
}

const defaultSettings: NotificationSetting[] = [
  { id: 'contribution_reminder', type: 'CONTRIBUTION_DUE_REMINDER', label: 'Contribution Reminders', labelAm: 'የመዋጮ ማስታወሻ', inApp: true, sms: true, email: false, push: true },
  { id: 'draw_scheduled', type: 'DRAW_SCHEDULED', label: 'Draw Scheduled', labelAm: 'ዕጣ ተይዟል', inApp: true, sms: true, email: true, push: true },
  { id: 'contribution_approved', type: 'CONTRIBUTION_APPROVED', label: 'Contribution Approved', labelAm: 'መዋጮ ተፈቅዷል', inApp: true, sms: false, email: false, push: true },
  { id: 'kyc_status', type: 'KYC_APPROVED', label: 'KYC Updates', labelAm: 'KYC ማረጋገጫ', inApp: true, sms: false, email: false, push: true },
  { id: 'penalty_applied', type: 'PENALTY_APPLIED', label: 'Penalty Alerts', labelAm: 'ቅጣት ማስታወሻ', inApp: true, sms: true, email: false, push: true },
];

export default function NotificationsScreen() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<NotificationSetting[]>(defaultSettings);
  const [isLoading, setIsLoading] = useState(false);
  const lang = getLanguage();

  const toggleChannel = (id: string, channel: 'inApp' | 'sms' | 'email' | 'push') => {
    setSettings((prev) => prev.map((s) => s.id === id ? { ...s, [channel]: !s[channel] } : s));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{lang === 'am' ? 'ማሳወቂያዎች' : 'Notifications'}</Text>
        <View style={styles.headerRight} />
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {settings.map((setting) => (
          <View key={setting.id} style={styles.settingCard}>
            <Text style={styles.settingTitle}>{lang === 'am' ? setting.labelAm : setting.label}</Text>
            <View style={styles.channels}>
              <View style={styles.channelRow}>
                <View style={styles.channelLabel}>
                  <Bell size={16} color={colors.primary[600]} />
                  <Text style={styles.channelText}>In-App</Text>
                </View>
                <Switch value={setting.inApp} onValueChange={() => toggleChannel(setting.id, 'inApp')} trackColor={{ false: colors.neutral[300], true: colors.primary[200] }} thumbColor={setting.inApp ? colors.primary[600] : colors.neutral[0]} />
              </View>
              <View style={styles.channelRow}>
                <View style={styles.channelLabel}>
                  <Smartphone size={16} color={colors.secondary[600]} />
                  <Text style={styles.channelText}>SMS</Text>
                </View>
                <Switch value={setting.sms} onValueChange={() => toggleChannel(setting.id, 'sms')} trackColor={{ false: colors.neutral[300], true: colors.secondary[200] }} thumbColor={setting.sms ? colors.secondary[600] : colors.neutral[0]} />
              </View>
              <View style={styles.channelRow}>
                <View style={styles.channelLabel}>
                  <Mail size={16} color={colors.accent[600]} />
                  <Text style={styles.channelText}>Email</Text>
                </View>
                <Switch value={setting.email} onValueChange={() => toggleChannel(setting.id, 'email')} trackColor={{ false: colors.neutral[300], true: colors.accent[200] }} thumbColor={setting.email ? colors.accent[600] : colors.neutral[0]} />
              </View>
              <View style={styles.channelRow}>
                <View style={styles.channelLabel}>
                  <Volume2 size={16} color={colors.warning[600]} />
                  <Text style={styles.channelText}>Push</Text>
                </View>
                <Switch value={setting.push} onValueChange={() => toggleChannel(setting.id, 'push')} trackColor={{ false: colors.neutral[300], true: colors.warning[200] }} thumbColor={setting.push ? colors.warning[600] : colors.neutral[0]} />
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral[50] },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing[4], paddingTop: spacing[6], paddingBottom: spacing[4],
    backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200],
  },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.neutral[100], justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: typography.fontSize['2xl'], fontWeight: '700', color: colors.neutral[900] },
  headerRight: { width: 40 },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing[4], paddingBottom: spacing[8] },
  settingCard: {
    backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4],
    marginBottom: spacing[3], ...shadows.sm,
  },
  settingTitle: { fontSize: typography.fontSize.base, fontWeight: '600', color: colors.neutral[900], marginBottom: spacing[3] },
  channels: { gap: spacing[2] },
  channelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing[2] },
  channelLabel: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  channelText: { fontSize: typography.fontSize.sm, color: colors.neutral[600] },
});
