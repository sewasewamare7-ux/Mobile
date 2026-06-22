import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, setLanguage, formatDateTime } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import {
  User,
  Settings,
  Bell,
  Shield,
  Globe,
  ChevronRight,
  LogOut,
  HelpCircle,
  FileText,
  Award,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react-native';

export default function ProfileScreen() {
  const { user, userRoles, signOut, isLoading } = useAuth();
  const [currentLanguage, setCurrentLanguage] = useState<'am' | 'en'>('am');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    setCurrentLanguage(getLanguage());
  }, []);

  const handleLanguageChange = async (lang: 'am' | 'en') => {
    await setLanguage(lang);
    setCurrentLanguage(lang);
  };

  const handleSignOut = async () => {
    Alert.alert(
      getLanguage() === 'am' ? 'ውጣ' : 'Sign Out',
      getLanguage() === 'am'
        ? 'እርግጠኛ ነዎት መውጣት ይፈልጋሉ?'
        : 'Are you sure you want to sign out?',
      [
        { text: getLanguage() === 'am' ? 'አይ' : 'Cancel', style: 'cancel' },
        {
          text: getLanguage() === 'am' ? 'አዎ' : 'Yes',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/auth/login');
          },
        },
      ]
    );
  };

  const getKycLevelLabel = (level: number): string => {
    switch (level) {
      case 1:
        return getLanguage() === 'am' ? 'ደረጃ 1' : 'Level 1';
      case 2:
        return getLanguage() === 'am' ? 'ደረጃ 2' : 'Level 2';
      case 3:
        return getLanguage() === 'am' ? 'ደረጃ 3' : 'Level 3';
      default:
        return getLanguage() === 'am' ? 'ያልተረጋገጠ' : 'Unverified';
    }
  };

  const getKycStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'ACTIVE':
        return CheckCircle;
      case 'SUBMITTED':
      case 'UNDER_REVIEW':
        return Clock;
      default:
        return AlertCircle;
    }
  };

  const getKycStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'ACTIVE':
        return colors.success[600];
      case 'SUBMITTED':
      case 'UNDER_REVIEW':
        return colors.warning[600];
      default:
        return colors.error[600];
    }
  };

  const isStaff = userRoles.some(role => role.role_level <= 9);

  interface MenuItem {
    icon: any;
    label: string;
    onPress?: () => void;
    value?: string | boolean;
    toggle?: boolean;
    onToggle?: (value: boolean) => void;
    customContent?: React.ReactNode;
  }

  interface MenuSection {
    section: string;
    title: string;
    items: MenuItem[];
  }

  const menuItems: MenuSection[] = [
    {
      section: 'account',
      title: getLanguage() === 'am' ? 'መለያ' : 'Account',
      items: [
        {
          icon: User,
          label: getLanguage() === 'am' ? 'ግለ መረጃ አርትዕ' : 'Edit Profile',
          onPress: () => router.push('/profile/edit'),
        },
        {
          icon: Shield,
          label: t('kyc_verification'),
          value: getKycLevelLabel(user?.kyc_level || 0),
          onPress: () => router.push('/auth/kyc'),
        },
        {
          icon: Award,
          label: getLanguage() === 'am' ? 'ሚናዎች' : 'Roles',
          value: userRoles.length > 0 ? userRoles[0].role_name : 'MEMBER',
        },
      ],
    },
    {
      section: 'preferences',
      title: getLanguage() === 'am' ? 'ምርጫዎች' : 'Preferences',
      items: [
        {
          icon: Bell,
          label: t('notifications'),
          toggle: true,
          value: notificationsEnabled,
          onToggle: setNotificationsEnabled,
        },
        {
          icon: Globe,
          label: t('language'),
          onPress: () => {},
          customContent: (
            <View style={styles.languageSelector}>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  currentLanguage === 'am' && styles.languageButtonActive,
                ]}
                onPress={() => handleLanguageChange('am')}
              >
                <Text
                  style={[
                    styles.languageText,
                    currentLanguage === 'am' && styles.languageTextActive,
                  ]}
                >
                  አማ
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.languageButton,
                  currentLanguage === 'en' && styles.languageButtonActive,
                ]}
                onPress={() => handleLanguageChange('en')}
              >
                <Text
                  style={[
                    styles.languageText,
                    currentLanguage === 'en' && styles.languageTextActive,
                  ]}
                >
                  EN
                </Text>
              </TouchableOpacity>
            </View>
          ),
        },
      ],
    },
    {
      section: 'support',
      title: getLanguage() === 'am' ? 'ድጋፍ' : 'Support',
      items: [
        {
          icon: HelpCircle,
          label: t('help'),
          onPress: () => {},
        },
        {
          icon: FileText,
          label: getLanguage() === 'am' ? 'ደንብ' : 'Terms',
          onPress: () => {},
        },
        {
          icon: FileText,
          label: getLanguage() === 'am' ? 'መመሪያ' : 'Guide',
          onPress: () => {},
        },
      ],
    },
  ];

  if (isStaff) {
    menuItems.push({
      section: 'admin',
      title: getLanguage() === 'am' ? 'አስተዳደር' : 'Admin',
      items: [
        {
          icon: Settings,
          label: t('admin_dashboard'),
          onPress: () => router.push('/admin/dashboard'),
        },
      ],
    });
  }

  const KycStatusIcon = getKycStatusIcon(user?.kyc_status || 'UNVERIFIED');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.full_name?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
          <View style={[styles.kycBadge, { backgroundColor: getKycStatusColor(user?.kyc_status || 'UNVERIFIED')}]}>
            <KycStatusIcon size={12} color={colors.neutral[0]} />
          </View>
        </View>
        <Text style={styles.userName}>{user?.full_name || 'Member'}</Text>
        <Text style={styles.userPhone}>{user?.phone_number || ''}</Text>
        <View style={styles.kycLevelContainer}>
          <Text style={styles.kycLevelText}>
            {getKycLevelLabel(user?.kyc_level || 0)}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {menuItems.map((section) => (
          <View key={section.section} style={styles.menuSection}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, index) => (
                <TouchableOpacity
                  key={item.label}
                  style={[
                    styles.menuItem,
                    index > 0 && styles.menuItemBorder,
                  ]}
                  onPress={item.onPress}
                  disabled={!item.onPress && !item.onToggle}
                >
                  <View style={styles.menuItemLeft}>
                    <View style={styles.menuIconContainer}>
                      <item.icon size={20} color={colors.primary[600]} />
                    </View>
                    <Text style={styles.menuItemLabel}>{item.label}</Text>
                  </View>

                  <View style={styles.menuItemRight}>
                    {item.customContent}
                    {item.toggle !== undefined && item.value !== undefined && typeof item.value === 'boolean' && (
                      <Switch
                        value={item.value as boolean}
                        onValueChange={item.onToggle}
                        trackColor={{
                          false: colors.neutral[300],
                          true: colors.primary[200],
                        }}
                        thumbColor={
                          item.value ? colors.primary[600] : colors.neutral[0]
                        }
                      />
                    )}
                    {item.value && !item.toggle && !item.customContent && typeof item.value === 'string' && (
                      <Text style={styles.menuItemValue}>{item.value}</Text>
                    )}
                    {item.onPress && !item.toggle && !item.customContent && (
                      <ChevronRight size={20} color={colors.neutral[400]} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <LogOut size={20} color={colors.error[600]} />
          <Text style={styles.signOutText}>{t('logout')}</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>
          Lakeview Digital Equb v1.0.0
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.neutral[50],
  },
  header: {
    alignItems: 'center',
    paddingTop: spacing[8],
    paddingBottom: spacing[6],
    paddingHorizontal: spacing[4],
    backgroundColor: colors.primary[600],
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: spacing[3],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.neutral[0],
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  avatarText: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: '700',
    color: colors.primary[600],
  },
  kycBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.neutral[0],
  },
  userName: {
    fontSize: typography.fontSize['xl'],
    fontWeight: '700',
    color: colors.neutral[0],
  },
  userPhone: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[200],
    marginTop: spacing[1],
  },
  kycLevelContainer: {
    marginTop: spacing[2],
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: borderRadius.full,
  },
  kycLevelText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[0],
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
    padding: spacing[4],
  },
  menuSection: {
    marginBottom: spacing[4],
  },
  sectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
    color: colors.neutral[500],
    marginBottom: spacing[2],
    marginLeft: spacing[1],
  },
  menuCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[4],
  },
  menuItemBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.neutral[100],
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  menuItemLabel: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[800],
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  menuItemValue: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
  },
  languageSelector: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  languageButton: {
    paddingVertical: spacing[1.5],
    paddingHorizontal: spacing[3],
    borderRadius: borderRadius.md,
    backgroundColor: colors.neutral[100],
  },
  languageButtonActive: {
    backgroundColor: colors.primary[600],
  },
  languageText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.neutral[600],
  },
  languageTextActive: {
    color: colors.neutral[0],
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral[0],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
    marginTop: spacing[4],
    gap: spacing[2],
    ...shadows.sm,
  },
  signOutText: {
    fontSize: typography.fontSize.base,
    color: colors.error[600],
    fontWeight: '600',
  },
  versionText: {
    fontSize: typography.fontSize.xs,
    color: colors.neutral[400],
    textAlign: 'center',
    marginTop: spacing[6],
    marginBottom: spacing[4],
  },
});
