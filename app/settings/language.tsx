import React, { useState, useEffect }  from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage, setLanguage, Language } from '@/lib/i18n';
import {
  ChevronLeft, Globe, CheckCircle,
} from 'lucide-react-native';

const languages: { code: Language; label: string; labelNative: string; flag: string }[] = [
  { code: 'am', label: 'Amharic', labelNative: 'አማርኛ', flag: 'ET' },
  { code: 'en', label: 'English', labelNative: 'English', flag: 'GB' },
];

export default function LanguageScreen() {
  const [currentLang, setCurrentLang] = useState<Language>('am');

  useEffect(() => {
    setCurrentLang(getLanguage());
  }, []);

  const handleSelect = async (lang: Language) => {
    await setLanguage(lang);
    setCurrentLang(lang);
    Alert.alert(
      'Success',
      lang === 'am' ? 'ቋንቋ ተቀይሯል' : 'Language updated',
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Language</Text>
        <View style={styles.headerRight} />
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {languages.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[styles.langCard, currentLang === lang.code && styles.langCardActive]}
            onPress={() => handleSelect(lang.code)}
          >
            <View style={styles.langInfo}>
              <View style={styles.flagContainer}>
                <Text style={styles.flagText}>{lang.flag}</Text>
              </View>
              <View>
                <Text style={styles.langLabel}>{lang.label}</Text>
                <Text style={styles.langNative}>{lang.labelNative}</Text>
              </View>
            </View>
            {currentLang === lang.code && (
              <CheckCircle size={24} color={colors.primary[600]} />
            )}
          </TouchableOpacity>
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
  langCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4],
    marginBottom: spacing[3], ...shadows.sm,
  },
  langCardActive: { borderWidth: 2, borderColor: colors.primary[600] },
  langInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  flagContainer: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[100], justifyContent: 'center', alignItems: 'center' },
  flagText: { fontSize: typography.fontSize.lg },
  langLabel: { fontSize: typography.fontSize.base, fontWeight: '600', color: colors.neutral[900] },
  langNative: { fontSize: typography.fontSize.sm, color: colors.neutral[500], marginTop: spacing[0.5] },
});
