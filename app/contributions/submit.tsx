import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage, formatCurrency } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import {
  ChevronLeft,
  Camera,
  Upload,
  Wallet,
  Building,
  MapPin,
  User,
  FileText,
  Calendar,
  ChevronDown,
  CheckCircle,
  AlertCircle,
} from 'lucide-react-native';

interface Group {
  group_id: string;
  group_name: string;
  group_type: 'WEEKLY' | 'MONTHLY';
  contribution_amount_etb: number;
}

interface Cycle {
  cycle_id: string;
  cycle_number: number;
  status: string;
  contribution_due_at: string;
}

const BANKS = [
  'Bank of Abyssinia',
  'Commercial Bank of Ethiopia',
  'Awash Bank',
  'Dashen Bank',
  'Zemen Bank',
  'Bank of Addis',
  'Cooperative Bank of Oromia',
  'Nib International Bank',
  'Wegagen Bank',
  'United Bank',
];

export default function ContributionSubmitScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showGroupPicker, setShowGroupPicker] = useState(false);
  const [showBankPicker, setShowBankPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [currentCycle, setCurrentCycle] = useState<Cycle | null>(null);
  const [membershipId, setMembershipId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    contribution_amount_etb: '',
    declared_payment_date: new Date().toISOString().split('T')[0],
    bank_name: '',
    bank_branch: '',
    bank_account_number: '',
    transaction_reference: '',
    depositor_name: user?.full_name || '',
    member_notes: '',
    payment_slip_url: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadGroups();
  }, [user]);

  const loadGroups = async () => {
    if (!user) return;

    try {
      const { data: memberships } = await supabase
        .from('group_memberships')
        .select(`
          membership_id,
          groups (
            group_id,
            group_name,
            group_type,
            contribution_amount_etb,
            status
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'ACTIVE');

      if (memberships && memberships.length > 0) {
        const groupsData = memberships.map((m: any) => ({
          ...m.groups,
          membership_id: m.membership_id,
        }));
        setGroups(groupsData);

        // Auto-select first group
        const firstGroup = groupsData[0];
        setSelectedGroup(firstGroup);
        setFormData((prev) => ({
          ...prev,
          contribution_amount_etb: firstGroup.contribution_amount_etb.toString(),
        }));

        loadCycleAndMembership(firstGroup.group_id);
      }
    } catch (error) {
      console.error('Error loading groups:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCycleAndMembership = async (groupId: string) => {
    if (!user) return;

    try {
      // Get active cycle
      const { data: cycles } = await supabase
        .from('cycles')
        .select('*')
        .eq('group_id', groupId)
        .eq('status', 'ACTIVE')
        .limit(1);

      if (cycles && cycles.length > 0) {
        setCurrentCycle(cycles[0]);
      }

      // Get membership ID
      const { data: membership } = await supabase
        .from('group_memberships')
        .select('membership_id')
        .eq('user_id', user.id)
        .eq('group_id', groupId)
        .eq('status', 'ACTIVE')
        .single();

      if (membership) {
        setMembershipId(membership.membership_id);
      }
    } catch (error) {
      console.error('Error loading cycle:', error);
    }
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        t('error'),
        getLanguage() === 'am'
          ? 'እባክዎ ምስል መመርጠት ፈቃድ ይስጡ'
          : 'Please grant photo library access'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setFormData((prev) => ({
        ...prev,
        payment_slip_url: result.assets[0].uri,
      }));
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        t('error'),
        getLanguage() === 'am' ? 'እባክዎ ካሜራ ፈቃድ ይስጡ' : 'Please grant camera access'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setFormData((prev) => ({
        ...prev,
        payment_slip_url: result.assets![0].uri,
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedGroup) {
      newErrors.group = getLanguage() === 'am' ? 'ቡድን ምረጥ' : 'Please select a group';
    }

    if (!formData.contribution_amount_etb || parseFloat(formData.contribution_amount_etb) <= 0) {
      newErrors.amount = getLanguage() === 'am' ? 'መጠን ያስገቡ' : 'Enter amount';
    }

    if (!formData.declared_payment_date) {
      newErrors.date = getLanguage() === 'am' ? 'ቀን ያስገቡ' : 'Enter date';
    }

    if (!formData.bank_name) {
      newErrors.bank = getLanguage() === 'am' ? 'ባንክ ምረጥ' : 'Select bank';
    }

    if (!formData.bank_branch) {
      newErrors.branch = getLanguage() === 'am' ? 'ቅርንጫት ያስገቡ' : 'Enter branch';
    }

    if (!formData.depositor_name) {
      newErrors.depositor = getLanguage() === 'am' ? 'ያለፈው ስም ያስገባ' : 'Enter depositor name';
    }

    if (!formData.payment_slip_url) {
      newErrors.slip = getLanguage() === 'am' ? 'የክፍያ ተረጋጊያ አስገባ' : 'Upload payment slip';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !user || !selectedGroup || !currentCycle || !membershipId) return;

    setIsSubmitting(true);
    try {
      // Create verification form data
      const verificationForm = {
        form_version: '1.0',
        group_id: selectedGroup.group_id,
        cycle_id: currentCycle.cycle_id,
        member_full_name: user.full_name,
        member_phone: user.phone_number,
        declared_payment_date: formData.declared_payment_date,
        declared_amount_etb: parseFloat(formData.contribution_amount_etb),
        bank_name: formData.bank_name,
        bank_branch: formData.bank_branch,
        depositor_name: formData.depositor_name,
        transaction_reference: formData.transaction_reference,
        member_declaration: 'I confirm that the bank payment slip I am uploading is genuine, unedited, and represents my actual contribution payment for this Equb cycle.',
        declaration_accepted: true,
        submission_timestamp: new Date().toISOString(),
      };

      const { error } = await supabase.from('contribution_submissions').insert({
        user_id: user.id,
        group_id: selectedGroup.group_id,
        cycle_id: currentCycle.cycle_id,
        membership_id: membershipId,
        contribution_amount_etb: parseFloat(formData.contribution_amount_etb),
        declared_payment_date: formData.declared_payment_date,
        bank_name: formData.bank_name,
        bank_branch: formData.bank_branch,
        bank_account_number: formData.bank_account_number || null,
        transaction_reference: formData.transaction_reference || null,
        depositor_name: formData.depositor_name,
        payment_slip_url: formData.payment_slip_url,
        form_data_json: verificationForm,
        member_notes: formData.member_notes || null,
        status: 'SUBMITTED',
        source_channel: 'MOBILE',
      });

      if (error) throw error;

      // Create audit event
      await supabase.from('audit_events').insert({
        event_type: 'CONTRIBUTION_SUBMITTED',
        entity_type: 'contribution_submission',
        performed_by: user.id,
        source_channel: 'MOBILE',
        event_payload: verificationForm,
      });

      Alert.alert(
        t('success'),
        getLanguage() === 'am'
          ? 'መዋጮዎ በተሳካ ሁኔታ ተልኳል። በማጣሪያ ሂደት ላይ ነው።'
          : 'Your contribution has been submitted successfully. It is now under review.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error submitting contribution:', error);
      Alert.alert(t('error'), t('error_generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  if (groups.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <AlertCircle size={48} color={colors.warning[500]} />
        <Text style={styles.emptyTitle}>
          {getLanguage() === 'am' ? 'ንቁ ቡድኖች የሉም' : 'No Active Groups'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {getLanguage() === 'am'
            ? 'መዋጮ ለማስገባት ቡድን ያስፈልግዎታል'
            : 'You need to join a group first to submit contributions'}
        </Text>
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() => router.push('/groups/join-list')}
        >
          <Text style={styles.emptyButtonText}>
            {getLanguage() === 'am' ? 'ቡድን ተቀላቀል' : 'Join a Group'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ChevronLeft size={24} color={colors.neutral[700]} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('submit_contribution')}</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Group Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('groups')}</Text>
          <TouchableOpacity
            style={[styles.pickerButton, errors.group && styles.inputError]}
            onPress={() => setShowGroupPicker(!showGroupPicker)}
          >
            {selectedGroup ? (
              <View style={styles.pickerContent}>
                <Wallet size={20} color={colors.primary[600]} />
                <View style={styles.pickerTextContainer}>
                  <Text style={styles.pickerTitle}>{selectedGroup.group_name}</Text>
                  <Text style={styles.pickerSubtitle}>
                    {formatCurrency(selectedGroup.contribution_amount_etb)} - {selectedGroup.group_type}
                  </Text>
                </View>
              </View>
            ) : (
              <Text style={styles.pickerPlaceholder}>{getLanguage() === 'am' ? 'ቡድን ምረጥ' : 'Select group'}</Text>
            )}
            <ChevronDown size={20} color={colors.neutral[400]} />
          </TouchableOpacity>

          {showGroupPicker && (
            <View style={styles.dropdown}>
              {groups.map((group) => (
                <TouchableOpacity
                  key={group.group_id}
                  style={[
                    styles.dropdownItem,
                    selectedGroup?.group_id === group.group_id && styles.dropdownItemActive,
                  ]}
                  onPress={() => {
                    setSelectedGroup(group);
                    setFormData((prev) => ({
                      ...prev,
                      contribution_amount_etb: group.contribution_amount_etb.toString(),
                    }));
                    loadCycleAndMembership(group.group_id);
                    setShowGroupPicker(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{group.group_name}</Text>
                  <Text style={styles.dropdownItemSubtext}>
                    {formatCurrency(group.contribution_amount_etb)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Payment Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'የክፍያ ዝርዝሮች' : 'Payment Details'}
          </Text>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('amount')} (ETB)</Text>
            <View style={[styles.inputRow, errors.amount && styles.inputError]}>
              <Wallet size={20} color={colors.neutral[400]} />
              <TextInput
                style={styles.input}
                value={formData.contribution_amount_etb}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, contribution_amount_etb: text }))
                }
                keyboardType="decimal-pad"
                placeholder={t('enter_amount')}
                placeholderTextColor={colors.neutral[400]}
              />
            </View>
            {errors.amount && <Text style={styles.errorText}>{errors.amount}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('payment_date')}</Text>
            <View style={[styles.inputRow, errors.date && styles.inputError]}>
              <Calendar size={20} color={colors.neutral[400]} />
              <TextInput
                style={styles.input}
                value={formData.declared_payment_date}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, declared_payment_date: text }))
                }
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.neutral[400]}
              />
            </View>
            {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('bank_name')}</Text>
            <TouchableOpacity
              style={[styles.pickerButton, errors.bank && styles.inputError]}
              onPress={() => setShowBankPicker(!showBankPicker)}
            >
              {formData.bank_name ? (
                <View style={styles.pickerContent}>
                  <Building size={20} color={colors.primary[600]} />
                  <Text style={styles.pickerTitle}>{formData.bank_name}</Text>
                </View>
              ) : (
                <Text style={styles.pickerPlaceholder}>{t('select_bank')}</Text>
              )}
              <ChevronDown size={20} color={colors.neutral[400]} />
            </TouchableOpacity>

            {showBankPicker && (
              <View style={styles.dropdown}>
                {BANKS.map((bank) => (
                  <TouchableOpacity
                    key={bank}
                    style={[
                      styles.dropdownItem,
                      formData.bank_name === bank && styles.dropdownItemActive,
                    ]}
                    onPress={() => {
                      setFormData((prev) => ({ ...prev, bank_name: bank }));
                      setShowBankPicker(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{bank}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {errors.bank && <Text style={styles.errorText}>{errors.bank}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('bank_branch')}</Text>
            <View style={[styles.inputRow, errors.branch && styles.inputError]}>
              <MapPin size={20} color={colors.neutral[400]} />
              <TextInput
                style={styles.input}
                value={formData.bank_branch}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, bank_branch: text }))
                }
                placeholder={getLanguage() === 'am' ? 'ቅርንጫት ያስገቡ' : 'Enter branch'}
                placeholderTextColor={colors.neutral[400]}
              />
            </View>
            {errors.branch && <Text style={styles.errorText}>{errors.branch}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>
              {getLanguage() === 'am' ? 'የግብይት ቁጥር' : 'Transaction Reference'} ({getLanguage() === 'am' ? 'ምርጫ' : 'Optional'})
            </Text>
            <View style={styles.inputRow}>
              <FileText size={20} color={colors.neutral[400]} />
              <TextInput
                style={styles.input}
                value={formData.transaction_reference}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, transaction_reference: text }))
                }
                placeholder={getLanguage() === 'am' ? 'ቁጥር ያስገቡ' : 'Enter reference'}
                placeholderTextColor={colors.neutral[400]}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>{t('depositor_name')}</Text>
            <View style={[styles.inputRow, errors.depositor && styles.inputError]}>
              <User size={20} color={colors.neutral[400]} />
              <TextInput
                style={styles.input}
                value={formData.depositor_name}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, depositor_name: text }))
                }
                placeholder={getLanguage() === 'am' ? 'ስም ያስገቡ' : 'Enter name'}
                placeholderTextColor={colors.neutral[400]}
              />
            </View>
            {errors.depositor && <Text style={styles.errorText}>{errors.depositor}</Text>}
          </View>
        </View>

        {/* Payment Slip Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('payment_slip')}</Text>

          {formData.payment_slip_url ? (
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: formData.payment_slip_url }}
                style={styles.imagePreview}
              />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() =>
                  setFormData((prev) => ({ ...prev, payment_slip_url: '' }))
                }
              >
                <Text style={styles.removeImageText}>X</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.uploadButtons}>
              <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                <Upload size={24} color={colors.primary[600]} />
                <Text style={styles.uploadButtonText}>
                  {getLanguage() === 'am' ? 'ምስል ምረጥ' : 'Choose Photo'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.uploadButton} onPress={takePhoto}>
                <Camera size={24} color={colors.primary[600]} />
                <Text style={styles.uploadButtonText}>
                  {getLanguage() === 'am' ? 'ፎቶ አንሳ' : 'Take Photo'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          {errors.slip && <Text style={styles.errorText}>{errors.slip}</Text>}
        </View>

        {/* Member Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'ማስታወሻ' : 'Notes'} ({getLanguage() === 'am' ? 'ምርጫ' : 'Optional'})
          </Text>
          <TextInput
            style={styles.textArea}
            value={formData.member_notes}
            onChangeText={(text) =>
              setFormData((prev) => ({ ...prev, member_notes: text }))
            }
            placeholder={getLanguage() === 'am' ? 'ተጨማሪ መረጃ...' : 'Additional notes...'}
            placeholderTextColor={colors.neutral[400]}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Declaration */}
        <View style={styles.declarationContainer}>
          <Text style={styles.declarationText}>
            {getLanguage() === 'am'
              ? 'የምለጥሰው የባንክ ክፍያ ተረጋጊያ እውነተኛ፣ ያልተለወጠ፣ እና የእኔን የኢቁብ መዋጮ ክፍያ የሚወክል መሆኑን አረጋግጣለሁ።'
              : 'I confirm that the bank payment slip I am uploading is genuine, unedited, and represents my actual contribution payment for this Equb cycle.'}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.neutral[0]} />
          ) : (
            <>
              <CheckCircle size={20} color={colors.neutral[0]} />
              <Text style={styles.submitButtonText}>{t('submit')}</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[6],
    backgroundColor: colors.neutral[50],
  },
  emptyTitle: {
    fontSize: typography.fontSize['xl'],
    fontWeight: '600',
    color: colors.neutral[900],
    marginTop: spacing[4],
  },
  emptySubtitle: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[500],
    textAlign: 'center',
    marginTop: spacing[2],
    marginBottom: spacing[4],
  },
  emptyButton: {
    backgroundColor: colors.primary[600],
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[6],
    borderRadius: borderRadius.lg,
  },
  emptyButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.base,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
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
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  headerRight: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[8],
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
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[3],
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    ...shadows.sm,
  },
  pickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pickerTextContainer: {
    marginLeft: spacing[3],
  },
  pickerTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: '500',
    color: colors.neutral[900],
  },
  pickerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[0.5],
  },
  pickerPlaceholder: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[400],
  },
  dropdown: {
    marginTop: spacing[2],
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    ...shadows.md,
    overflow: 'hidden',
  },
  dropdownItem: {
    padding: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral[100],
  },
  dropdownItemActive: {
    backgroundColor: colors.primary[50],
  },
  dropdownItemText: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[900],
  },
  dropdownItemSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[0.5],
  },
  inputContainer: {
    marginBottom: spacing[4],
  },
  inputLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
    color: colors.neutral[700],
    marginBottom: spacing[2],
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[3],
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    gap: spacing[3],
  },
  input: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.neutral[900],
  },
  inputError: {
    borderColor: colors.error[500],
  },
  errorText: {
    fontSize: typography.fontSize.sm,
    color: colors.error[600],
    marginTop: spacing[1],
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  uploadButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[4],
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.primary[200],
    borderStyle: 'dashed',
    gap: spacing[2],
  },
  uploadButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    fontWeight: '500',
  },
  imagePreviewContainer: {
    position: 'relative',
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: borderRadius.lg,
  },
  removeImageButton: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.error[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
  },
  textArea: {
    padding: spacing[3],
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    minHeight: 100,
    fontSize: typography.fontSize.base,
    color: colors.neutral[900],
    textAlignVertical: 'top',
  },
  declarationContainer: {
    padding: spacing[3],
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.primary[200],
    marginBottom: spacing[4],
  },
  declarationText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[700],
    lineHeight: typography.fontSize.sm * typography.lineHeight.normal,
    textAlign: 'center',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[600],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
    ...shadows.md,
  },
  submitButtonDisabled: {
    backgroundColor: colors.neutral[300],
  },
  submitButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[0],
  },
});
