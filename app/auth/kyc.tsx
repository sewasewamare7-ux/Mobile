import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/lib/theme';
import { t, getLanguage } from '@/lib/i18n';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import {
  CheckCircle,
  Upload,
  ChevronRight,
  FileText,
  Camera,
  Building,
  MapPin,
  ChevronLeft,
} from 'lucide-react-native';

interface KYCLevel {
  level: number;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  documents: string[];
  documentsEn: string[];
}

const kycLevels: KYCLevel[] = [
  {
    level: 1,
    title: 'መሰረታዊ ማረጋገጫ',
    titleEn: 'Basic Verification',
    description: 'ብሄራዊ መታወቂያ ማሳያ',
    descriptionEn: 'National ID required',
    documents: ['ብሄራዊ መታወቂያ'],
    documentsEn: ['National ID'],
  },
  {
    level: 2,
    title: 'ደረጃ 2 ማረጋገጫ',
    titleEn: 'Level 2 Verification',
    description: 'ብሄራዊ መታወቂያ + ራስን የሚያሳይ ፎቶ',
    descriptionEn: 'National ID + Selfie photo',
    documents: ['ብሄራዊ መታወቂያ', 'ራስን የሚያሳይ ፎቶ'],
    documentsEn: ['National ID', 'Selfie'],
  },
  {
    level: 3,
    title: 'ደረጃ 3 ማረጋገጫ',
    titleEn: 'Level 3 Verification',
    description: 'ሙሉ ማረጋገጫ - ባንክ እና ኑሮ ማረጋገጫ',
    descriptionEn: 'Full verification - Bank & Residency proof',
    documents: ['ብሄራዊ መታወቂያ', 'ራስን የሚያሳይ ፎቶ', 'የባንክ መለያ ማረጋገጫ', 'የኑሮ ማረጋገጫ'],
    documentsEn: ['National ID', 'Selfie', 'Bank Account Proof', 'Residency Proof'],
  },
];

export default function KYCScreen() {
  const { user, refreshUser } = useAuth();
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [kycStatus, setKycStatus] = useState<{
    level: number;
    status: string;
    rejection_reason?: string;
  } | null>(null);

  const [documents, setDocuments] = useState<{
    national_id_url: string | null;
    selfie_url: string | null;
    bank_proof_url: string | null;
    residency_url: string | null;
  }>({
    national_id_url: null,
    selfie_url: null,
    bank_proof_url: null,
    residency_url: null,
  });

  useEffect(() => {
    loadKYCStatus();
  }, [user]);

  const loadKYCStatus = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('kyc_submissions')
        .select('*')
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .single();

      if (data) {
        setKycStatus({
          level: data.kyc_level,
          status: data.status,
          rejection_reason: data.rejection_reason,
        });

        if (data.status === 'APPROVED') {
          setSelectedLevel(data.kyc_level);
        }
      }
    } catch (error) {
      console.log('No KYC submission found');
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async (documentType: string) => {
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
      setDocuments((prev) => ({
        ...prev,
        [documentType]: result.assets[0].uri,
      }));
    }
  };

  const takePhoto = async (documentType: string) => {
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
      setDocuments((prev) => ({
        ...prev,
        [documentType]: result.assets![0].uri,
      }));
    }
  };

  const handleSubmit = async () => {
    if (!user) return;

    const requiredDocs = getRequiredDocuments(selectedLevel);
    const allUploaded = requiredDocs.every((doc) => {
      const key = doc.key as keyof typeof documents;
      return documents[key] !== null;
    });

    if (!allUploaded) {
      Alert.alert(
        t('error'),
        getLanguage() === 'am'
          ? 'እባክዎ ሁሉንም አስፈላጊ ሰነዶች ያስገቡ'
          : 'Please upload all required documents'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('kyc_submissions').insert({
        user_id: user.id,
        kyc_level: selectedLevel,
        national_id_url: documents.national_id_url,
        selfie_url: documents.selfie_url,
        bank_proof_url: documents.bank_proof_url,
        residency_url: documents.residency_url,
        status: 'SUBMITTED',
      });

      if (error) throw error;

      Alert.alert(
        t('success'),
        getLanguage() === 'am'
          ? 'KYC ሰነዶዎ ተልኳል። በማጣሪያ ሂደት ላይ ነው።'
          : 'Your KYC documents have been submitted for review.'
      );

      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert(t('error'), t('error_generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRequiredDocuments = (level: number) => {
    const allDocs = [
      { key: 'national_id_url', label: 'National ID', labelAm: 'ብሄራዊ መታወቂያ', icon: FileText },
      { key: 'selfie_url', label: 'Selfie', labelAm: 'ራስን የሚያሳይ ፎቶ', icon: Camera },
      { key: 'bank_proof_url', label: 'Bank Proof', labelAm: 'የባንክ መለያ ማረጋገጫ', icon: Building },
      { key: 'residency_url', label: 'Residency Proof', labelAm: 'የኑሮ ማረጋገጫ', icon: MapPin },
    ];

    if (level === 1) return [allDocs[0]];
    if (level === 2) return [allDocs[0], allDocs[1]];
    return allDocs;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={colors.neutral[700]} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('kyc_verification')}</Text>
          <Text style={styles.subtitle}>
            {getLanguage() === 'am'
              ? 'የእርስዎን መታወቂያ ማረጋግጥ'
              : 'Verify your identity to participate'}
          </Text>
        </View>

        <View style={styles.levelsContainer}>
          {kycLevels.map((level) => {
            const levelCompleted = kycStatus && kycStatus.level >= level.level && kycStatus.status === 'APPROVED';
            const levelActive = selectedLevel === level.level;
            const levelDisabled = kycStatus && kycStatus.level === level.level && kycStatus.status === 'APPROVED';
            return (
            <TouchableOpacity
              key={level.level}
              style={[
                styles.levelCard,
                levelActive && styles.levelCardActive,
                levelCompleted && styles.levelCardComplete,
              ]}
              onPress={() => setSelectedLevel(level.level)}
              disabled={!!levelDisabled}
            >
              <View style={styles.levelHeader}>
                <View
                  style={[
                    styles.levelBadge,
                    levelCompleted && styles.levelBadgeComplete,
                  ]}
                >
                  {levelCompleted ? (
                    <CheckCircle size={20} color={colors.success[600]} />
                  ) : (
                    <Text style={styles.levelBadgeText}>{level.level}</Text>
                  )}
                </View>
                <View style={styles.levelInfo}>
                  <Text style={styles.levelTitle}>
                    {getLanguage() === 'am' ? level.title : level.titleEn}
                  </Text>
                  <Text style={styles.levelDescription}>
                    {getLanguage() === 'am' ? level.description : level.descriptionEn}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
          })}
        </View>

        <View style={styles.documentsSection}>
          <Text style={styles.sectionTitle}>
            {getLanguage() === 'am' ? 'ሰነዶች ያስገቡ' : 'Upload Documents'}
          </Text>

          {getRequiredDocuments(selectedLevel).map((doc) => {
            const docKey = doc.key as keyof typeof documents;
            const hasDocument = documents[docKey] !== null;
            const IconComponent = doc.icon;

            return (
              <View key={doc.key} style={styles.documentCard}>
                <View style={styles.documentHeader}>
                  <IconComponent size={24} color={colors.primary[600]} />
                  <Text style={styles.documentLabel}>
                    {getLanguage() === 'am' ? doc.labelAm : doc.label}
                  </Text>
                </View>

                {hasDocument ? (
                  <View style={styles.previewContainer}>
                    <Image
                      source={{ uri: documents[docKey]! }}
                      style={styles.previewImage}
                    />
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() =>
                        setDocuments((prev) => ({ ...prev, [docKey]: null }))
                      }
                    >
                      <Text style={styles.removeButtonText}>X</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.uploadButtons}>
                    <TouchableOpacity
                      style={styles.uploadButton}
                      onPress={() => pickImage(doc.key)}
                    >
                      <Upload size={20} color={colors.neutral[600]} />
                      <Text style={styles.uploadButtonText}>
                        {getLanguage() === 'am' ? 'ምስል ምረጥ' : 'Choose Photo'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.uploadButton}
                      onPress={() => takePhoto(doc.key)}
                    >
                      <Camera size={20} color={colors.neutral[600]} />
                      <Text style={styles.uploadButtonText}>
                        {getLanguage() === 'am' ? '�ርግ አስገባ' : 'Take Photo'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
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
              <Text style={styles.submitButtonText}>
                {getLanguage() === 'am' ? 'አስገባ' : 'Submit'}
              </Text>
              <ChevronRight size={20} color={colors.neutral[0]} />
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.skipButton} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.skipButtonText}>
            {getLanguage() === 'am' ? ' حالاይከስም ቀጥል' : 'Skip for now'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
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
  scrollContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[6],
    paddingBottom: spacing[8],
  },
  header: {
    marginBottom: spacing[6],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[0],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[4],
    ...shadows.sm,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    color: colors.neutral[900],
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.neutral[500],
    marginTop: spacing[1],
  },
  levelsContainer: {
    marginBottom: spacing[6],
  },
  levelCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    borderWidth: 2,
    borderColor: colors.neutral[200],
    ...shadows.sm,
  },
  levelCardActive: {
    borderColor: colors.primary[600],
    backgroundColor: colors.primary[50],
  },
  levelCardComplete: {
    borderColor: colors.success[500],
    backgroundColor: colors.success[50],
  },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[3],
  },
  levelBadgeComplete: {
    backgroundColor: colors.success[100],
  },
  levelBadgeText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.neutral[600],
  },
  levelInfo: {
    flex: 1,
  },
  levelTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
  },
  levelDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[500],
    marginTop: spacing[0.5],
  },
  documentsSection: {
    marginBottom: spacing[6],
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.neutral[900],
    marginBottom: spacing[3],
  },
  documentCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadows.sm,
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  documentLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: '500',
    color: colors.neutral[700],
    marginLeft: spacing[2],
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  uploadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    backgroundColor: colors.neutral[100],
    borderWidth: 1,
    borderColor: colors.neutral[200],
    borderStyle: 'dashed',
  },
  uploadButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.neutral[600],
    marginLeft: spacing[2],
  },
  previewContainer: {
    position: 'relative',
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 150,
    borderRadius: borderRadius.md,
  },
  removeButton: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.error[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.xs,
    fontWeight: '700',
  },
  submitButton: {
    backgroundColor: colors.primary[600],
    paddingVertical: spacing[3.5],
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  submitButtonDisabled: {
    backgroundColor: colors.neutral[300],
  },
  submitButtonText: {
    color: colors.neutral[0],
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    marginRight: spacing[1],
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: spacing[3],
  },
  skipButtonText: {
    color: colors.neutral[500],
    fontSize: typography.fontSize.base,
  },
});
