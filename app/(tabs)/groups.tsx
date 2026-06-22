import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { DS } from '@/lib/theme';
import { getLanguage, formatCurrency } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  Users,
  Calendar,
  Clock,
  ChevronRight,
  Plus,
  Wallet,
} from 'lucide-react-native';

interface Group {
  group_id: string;
  group_name: string;
  group_type: 'WEEKLY' | 'MONTHLY';
  contribution_amount_etb: number;
  member_capacity: number;
  draw_day_of_week: number | null;
  draw_day_of_month: number | null;
  draw_time_eat: string;
  status: string;
  created_at: string;
}

interface MembershipWithGroup {
  membership_id: string;
  status: string;
  joined_at: string | null;
  has_received_draw: boolean;
  draw_sequence: number | null;
  groups: Group;
}

export default function GroupsScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [memberships, setMemberships] = useState<MembershipWithGroup[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'pending'>('active');

  const isAm = getLanguage() === 'am';

  const loadMemberships = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('group_memberships')
        .select(`
          membership_id, status, joined_at, has_received_draw, draw_sequence,
          groups (
            group_id, group_name, group_type, contribution_amount_etb,
            member_capacity, draw_day_of_week, draw_day_of_month, draw_time_eat,
            status, created_at
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMemberships((data || []) as unknown as MembershipWithGroup[]);
    } catch (error) {
      console.error('Error loading memberships:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { loadMemberships(); }, [loadMemberships]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadMemberships();
    setRefreshing(false);
  }, [loadMemberships]);

  const activeMemberships = memberships.filter(m => m.status === 'ACTIVE' || m.status === 'SUSPENDED');
  const pendingMemberships = memberships.filter(m => m.status === 'PENDING');
  const currentList = activeTab === 'active' ? activeMemberships : pendingMemberships;

  const getDayName = (dayOfWeek: number): string => {
    const days = isAm
      ? ['ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ', 'እሑድ']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days[dayOfWeek] || '';
  };

  const renderGroupCard = ({ item }: { item: MembershipWithGroup }) => {
    const group = item.groups;
    const isActive = item.status === 'ACTIVE';

    return (
      <TouchableOpacity
        style={S.card}
        onPress={() => router.push(`/groups/${group.group_id}`)}
        activeOpacity={0.78}
      >
        <View style={S.cardTop}>
          <View style={S.badges}>
            <View style={[S.chip, { backgroundColor: DS.primary100 }]}>
              <Text style={[S.chipText, { color: DS.primaryDark }]}>
                {group.group_type === 'WEEKLY' ? (isAm ? 'ሳምንታዊ' : 'Weekly') : (isAm ? 'ወርሃዊ' : 'Monthly')}
              </Text>
            </View>
            {!isActive && (
              <View style={[S.chip, { backgroundColor: DS.gold100 }]}>
                <Text style={[S.chipText, { color: DS.goldDark }]}>{isAm ? 'በመጠባበቅ' : 'Pending'}</Text>
              </View>
            )}
            {item.has_received_draw && (
              <View style={[S.chip, { backgroundColor: DS.primary100 }]}>
                <Text style={[S.chipText, { color: DS.primaryDark }]}>{isAm ? 'ተቀባይ' : 'Received'}</Text>
              </View>
            )}
          </View>
          <ChevronRight size={16} color={DS.ink300} strokeWidth={2} />
        </View>

        <Text style={S.groupName}>{group.group_name}</Text>

        <View style={S.metaRow}>
          <View style={S.metaItem}>
            <Wallet size={14} color={DS.primary} strokeWidth={2} />
            <Text style={S.metaText}>{formatCurrency(group.contribution_amount_etb)}</Text>
          </View>
          <View style={S.metaDot} />
          <View style={S.metaItem}>
            <Calendar size={14} color={DS.goldDark} strokeWidth={2} />
            <Text style={S.metaText}>
              {group.group_type === 'WEEKLY'
                ? getDayName(group.draw_day_of_week || 0)
                : `${isAm ? 'ቀን' : 'Day'} ${group.draw_day_of_month || 1}`}
            </Text>
          </View>
          <View style={S.metaDot} />
          <View style={S.metaItem}>
            <Clock size={14} color={DS.ink400} strokeWidth={2} />
            <Text style={S.metaText}>{group.draw_time_eat}</Text>
          </View>
        </View>

        <View style={S.cardFoot}>
          <Users size={14} color={DS.ink400} strokeWidth={2} />
          <Text style={S.footText}>
            {isAm ? 'ከፍተኛ' : 'Capacity'}: {group.member_capacity}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={S.root}>
      <View style={S.header}>
        <Text style={S.headerTitle}>{isAm ? 'ቡድኖች' : 'Groups'}</Text>
        <TouchableOpacity
          style={S.cta}
          onPress={() => router.push('/groups/join-list')}
          activeOpacity={0.82}
        >
          <Plus size={16} color="#fff" strokeWidth={2.5} />
          <Text style={S.ctaText}>{isAm ? 'ቡድን ተቀላቀል' : 'Join Group'}</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={S.tabs}>
        <TouchableOpacity
          style={[S.tab, activeTab === 'active' && S.tabActive]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[S.tabText, activeTab === 'active' && S.tabTextActive]}>
            {isAm ? 'ንቁ' : 'Active'} ({activeMemberships.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[S.tab, activeTab === 'pending' && S.tabActive]}
          onPress={() => setActiveTab('pending')}
        >
          <Text style={[S.tabText, activeTab === 'pending' && S.tabTextActive]}>
            {isAm ? 'በመጠባበቅ' : 'Pending'} ({pendingMemberships.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={currentList}
        keyExtractor={(item) => item.membership_id}
        renderItem={renderGroupCard}
        contentContainerStyle={S.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={DS.primary} />
        }
        ListEmptyComponent={
          <View style={S.empty}>
            <View style={S.emptyIcon}>
              <Users size={32} color={DS.ink300} strokeWidth={1.5} />
            </View>
            <Text style={S.emptyTitle}>
              {activeTab === 'active'
                ? (isAm ? 'ንቁ ቡድኖች የሉም' : 'No active groups')
                : (isAm ? 'በመጠባበቅ ላይ ያሉ ቡድኖች የሉም' : 'No pending groups')}
            </Text>
            <Text style={S.emptySub}>
              {isAm ? 'ቡድን ለመቀላቀል ሞክር' : 'Browse and join an Equb group'}
            </Text>
            <TouchableOpacity
              style={S.emptyBtn}
              onPress={() => router.push('/groups/join-list')}
              activeOpacity={0.82}
            >
              <Text style={S.emptyBtnText}>{isAm ? 'ቡድን ተቀላቀል' : 'Join a Group'}</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: DS.bgApp },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: DS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: DS.line,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: DS.ink900, letterSpacing: -0.5 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: DS.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: DS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  ctaText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  tabs: {
    flexDirection: 'row',
    backgroundColor: DS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: DS.line,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: DS.primary },
  tabText: { fontSize: 14, color: DS.ink400, fontWeight: '600' },
  tabTextActive: { color: DS.primary, fontWeight: '700' },

  list: { padding: 16, paddingTop: 12 },

  card: {
    backgroundColor: DS.bgCard,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: DS.line,
    shadowColor: DS.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  badges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  chip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  chipText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.1 },

  groupName: { fontSize: 17, fontWeight: '700', color: DS.ink900, marginBottom: 12, letterSpacing: -0.2 },

  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 13, color: DS.ink500, fontWeight: '600' },
  metaDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: DS.ink300 },

  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: DS.line,
  },
  footText: { fontSize: 12, color: DS.ink400, fontWeight: '600' },

  empty: { alignItems: 'center', paddingTop: 64, paddingHorizontal: 32 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: DS.bgSunken,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: DS.ink700, marginBottom: 6, textAlign: 'center' },
  emptySub: { fontSize: 14, color: DS.ink400, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  emptyBtn: {
    backgroundColor: DS.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    shadowColor: DS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  emptyBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
