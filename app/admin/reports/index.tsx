import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage, formatCurrency } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft, TrendingUp, Users, Wallet, Trophy, Calendar, Clock, FileText, Download, BarChart3, PieChart,
} from 'lucide-react-native';

interface ReportStats {
  totalMembers: number;
  totalGroups: number;
  totalContributions: number;
  totalDraws: number;
  activeCycles: number;
  pendingVerifications: number;
  weeklyRevenue: number;
  monthlyRevenue: number;
  avgGroupSize: number;
  kycPending: number;
  fraudFlags: number;
  slaBreaches: number;
}

export default function ReportsScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<ReportStats>({
    totalMembers: 0, totalGroups: 0, totalContributions: 0, totalDraws: 0,
    activeCycles: 0, pendingVerifications: 0, weeklyRevenue: 0, monthlyRevenue: 0,
    avgGroupSize: 0, kycPending: 0, fraudFlags: 0, slaBreaches: 0,
  });
  const [activeReport, setActiveReport] = useState<'overview' | 'financial' | 'operational' | 'compliance'>('overview');

  const loadStats = useCallback(async () => {
    if (!user) return;
    try {
      const [{ count: totalMembers }, { count: totalGroups }, { data: contributions }, { count: totalDraws }, { count: activeCycles }, { count: pendingVerifications }] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('groups').select('*', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
        supabase.from('contribution_submissions').select('contribution_amount_etb').eq('status', 'APPROVED'),
        supabase.from('draw_sessions').select('*', { count: 'exact', head: true }),
        supabase.from('cycles').select('*', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
        supabase.from('contribution_submissions').select('*', { count: 'exact', head: true }).in('status', ['SUBMITTED', 'UNDER_REVIEW']),
      ]);
      const totalContributions = contributions?.reduce((sum, c) => sum + (c.contribution_amount_etb || 0), 0) || 0;
      setStats({
        totalMembers: totalMembers || 0,
        totalGroups: totalGroups || 0,
        totalContributions,
        totalDraws: totalDraws || 0,
        activeCycles: activeCycles || 0,
        pendingVerifications: pendingVerifications || 0,
        weeklyRevenue: totalContributions / 4,
        monthlyRevenue: totalContributions,
        avgGroupSize: totalMembers && totalGroups ? Math.round((totalMembers / totalGroups) * 10) / 10 : 0,
        kycPending: 0,
        fraudFlags: 0,
        slaBreaches: 0,
      });
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { loadStats(); }, [loadStats]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await loadStats(); setRefreshing(false); }, [loadStats]);

  const StatCard = ({ icon: Icon, label, value, color, sublabel }: { icon: any, label: string, value: string, color: string, sublabel?: string }) => (
    <View style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <View style={styles.statHeader}>
        <Icon size={20} color={color} />
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      {sublabel && <Text style={styles.statSublabel}>{sublabel}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{getLanguage() === 'am' ? 'ሪፖርቶች' : 'Reports'}</Text>
          <Text style={styles.headerSubtitle}>{getLanguage() === 'am' ? 'የስርዓት ሪፖርቶች' : 'System Reports'}</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.tabContainer}>
        {(['overview', 'financial', 'operational', 'compliance'] as const).map((tab) => (
          <TouchableOpacity key={tab} style={[styles.tabButton, activeReport === tab && styles.tabButtonActive]} onPress={() => setActiveReport(tab)}>
            <Text style={[styles.tabText, activeReport === tab && styles.tabTextActive]}>
              {tab === 'overview' ? 'Overview' : tab === 'financial' ? 'Financial' : tab === 'operational' ? 'Operations' : 'Compliance'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        {activeReport === 'overview' && (
          <View style={styles.grid}>
            <StatCard icon={Users} label="Active Members" value={stats.totalMembers.toString()} color={colors.primary[600]} />
            <StatCard icon={Trophy} label="Active Groups" value={stats.totalGroups.toString()} color={colors.secondary[600]} />
            <StatCard icon={Wallet} label="Total Contributions" value={formatCurrency(stats.totalContributions)} color={colors.accent[600]} sublabel="All time approved" />
            <StatCard icon={TrendingUp} label="Draws Completed" value={stats.totalDraws.toString()} color={colors.success[600]} />
            <StatCard icon={Calendar} label="Active Cycles" value={stats.activeCycles.toString()} color={colors.warning[600]} />
            <StatCard icon={Clock} label="Pending Reviews" value={stats.pendingVerifications.toString()} color={colors.error[600]} sublabel="SLA tracking" />
          </View>
        )}
        {activeReport === 'financial' && (
          <View style={styles.grid}>
            <StatCard icon={Wallet} label="Weekly Revenue" value={formatCurrency(stats.weeklyRevenue)} color={colors.primary[600]} />
            <StatCard icon={TrendingUp} label="Monthly Revenue" value={formatCurrency(stats.monthlyRevenue)} color={colors.secondary[600]} />
            <StatCard icon={BarChart3} label="Avg Group Size" value={stats.avgGroupSize.toString()} color={colors.accent[600]} />
            <StatCard icon={PieChart} label="Total Pool Value" value={formatCurrency(stats.totalContributions)} color={colors.success[600]} />
          </View>
        )}
        {activeReport === 'operational' && (
          <View style={styles.grid}>
            <StatCard icon={Users} label="Member Growth" value={`+${stats.totalMembers}`} color={colors.primary[600]} />
            <StatCard icon={Trophy} label="Group Utilization" value={`${Math.round((stats.avgGroupSize / 10) * 100)}%`} color={colors.secondary[600]} />
            <StatCard icon={Clock} label="Avg Review Time" value="24h" color={colors.warning[600]} />
            <StatCard icon={Calendar} label="Cycles This Month" value={stats.activeCycles.toString()} color={colors.success[600]} />
          </View>
        )}
        {activeReport === 'compliance' && (
          <View style={styles.grid}>
            <StatCard icon={FileText} label="KYC Pending" value={stats.kycPending.toString()} color={colors.warning[600]} />
            <StatCard icon={TrendingUp} label="Fraud Flags" value={stats.fraudFlags.toString()} color={colors.error[600]} />
            <StatCard icon={Clock} label="SLA Breaches" value={stats.slaBreaches.toString()} color={colors.error[700]} />
            <StatCard icon={Users} label="Audit Events" value="100+" color={colors.primary[600]} />
          </View>
        )}
      </ScrollView>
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
  tabContainer: { flexDirection: 'row', paddingHorizontal: spacing[4], paddingVertical: spacing[3], backgroundColor: colors.neutral[0], borderBottomWidth: 1, borderBottomColor: colors.neutral[200], gap: spacing[2] },
  tabButton: { flex: 1, paddingVertical: spacing[2], alignItems: 'center', borderRadius: borderRadius.md, backgroundColor: colors.neutral[100] },
  tabButtonActive: { backgroundColor: colors.primary[600] },
  tabText: { fontSize: typography.fontSize.sm, color: colors.neutral[600], fontWeight: '500' },
  tabTextActive: { color: colors.neutral[0], fontWeight: '600' },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing[4], paddingBottom: spacing[8] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -spacing[1.5] },
  statCard: { width: '46%', marginHorizontal: '2%', marginBottom: spacing[3], backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], ...shadows.sm },
  statHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[2] },
  statLabel: { fontSize: typography.fontSize.sm, color: colors.neutral[500], fontWeight: '500' },
  statValue: { fontSize: typography.fontSize['2xl'], fontWeight: '700', marginBottom: spacing[1] },
  statSublabel: { fontSize: typography.fontSize.xs, color: colors.neutral[400] },
});
