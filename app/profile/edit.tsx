import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { getLanguage } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  ChevronLeft, User, Phone, Mail, Save, AlertCircle, CheckCircle,
} from 'lucide-react-native';

export default function EditProfileScreen() {
  const { user, refreshUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    display_name: '',
    phone_number: '',
    email: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const lang = getLanguage();

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        display_name: user.display_name || '',
        phone_number: user.phone_number || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.full_name.trim()) newErrors.full_name = lang === 'am' ? 'ስም ያስፈልጋል' : 'Name is required';
    if (!formData.phone_number.trim()) newErrors.phone_number = lang === 'am' ? 'ስልክ ቁጥር ያስፈልጋል' : 'Phone is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || !user) return;
    setIsLoading(true);
    try {
      const { error } = await supabase.from('users').update({
        full_name: formData.full_name,
        display_name: formData.display_name || null,
        phone_number: formData.phone_number,
        email: formData.email || null,
        updated_at: new Date().toISOString(),
      }).eq('user_id', user.id);
      if (error) throw error;
      await refreshUser();
      Alert.alert('Success', lang === 'am' ? 'ግለ መረጃ ተቀይሯል' : 'Profile updated');
      router.back();
    } catch (e) {
      Alert.alert('Error', lang === 'am' ? 'ማዘመን አልተሳካም' : 'Update failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{lang === 'am' ? 'ግለ መረጃ አርትዕ' : 'Edit Profile'}</Text>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isLoading}>
          {isLoading ? <ActivityIndicator size="small" color={colors.primary[600]} /> : <Save size={20} color={colors.primary[600]} />}
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{formData.full_name.charAt(1).toUpperCase() || 'U'}</Text>
          </View>
        </View>
        <View style={styles.formCard}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{lang === 'am' ? 'ሙሉ ስም' : 'Full Name'}</Text>
            <View style={[styles.inputRow, errors.full_name && styles.inputError]}>
              <User size={18} color={colors.neutral[400]} />
              <TextInput style={styles.input} value={formData.full_name} onChangeText={(t) => setFormData({ ...formData, full_name: t })} placeholder={lang === 'am' ? 'ስም ያስገቡ' : 'Enter name'} />
            </View>
            {errors.full_name && <Text style={styles.errorText}>{errors.full_name}</Text>}
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{lang === 'am' ? 'መጠሪያ ስም' : 'Display Name'}</Text>
            <View style={styles.inputRow}>
              <User size={18} color={colors.neutral[400]} />
              <TextInput style={styles.input} value={formData.display_name} onChangeText={(t) => setFormData({ ...formData, display_name: t })} placeholder={lang === 'am' ? 'መጠሪያ ስም' : 'Display name'} />
            </View>
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{lang === 'am' ? 'ስልክ ቁጥር' : 'Phone Number'}</Text>
            <View style={[styles.inputRow, errors.phone_number && styles.inputError]}>
              <Phone size={18} color={colors.neutral[400]} />
              <TextInput style={styles.input} value={formData.phone_number} onChangeText={(t) => setFormData({ ...formData, phone_number: t })} keyboardType="phone-pad" placeholder="+251..." />
            </View>
            {errors.phone_number && <Text style={styles.errorText}>{errors.phone_number}</Text>}
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>{lang === 'am' ? 'ኢሜይል' : 'Email'}</Text>
            <View style={styles.inputRow}>
              <Mail size={18} color={colors.neutral[400]} />
              <TextInput style={styles.input} value={formData.email} onChangeText={(t) => setFormData({ ...formData, email: t })} keyboardType="email-address" autoCapitalize="none" placeholder="email@example.com" />
            </View>
          </View>
        </View>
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
  saveButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary[50], justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing[4], paddingBottom: spacing[8] },
  avatarSection: { alignItems: 'center', marginBottom: spacing[6] },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary[100], justifyContent: 'center', alignItems: 'center', ...shadows.lg },
  avatarText: { fontSize: typography.fontSize['3xl'], fontWeight: '700', color: colors.primary[600] },
  formCard: { backgroundColor: colors.neutral[0], borderRadius: borderRadius.lg, padding: spacing[4], ...shadows.sm },
  field: { marginBottom: spacing[4] },
  fieldLabel: { fontSize: typography.fontSize.sm, fontWeight: '500', color: colors.neutral[700], marginBottom: spacing[2] },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: spacing[3], backgroundColor: colors.neutral[50], borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.neutral[200], gap: spacing[3] },
  inputError: { borderColor: colors.error[500] },
  input: { flex: 1, fontSize: typography.fontSize.base, color: colors.neutral[900] },
  errorText: { fontSize: typography.fontSize.sm, color: colors.error[600], marginTop: spacing[1] },
});
