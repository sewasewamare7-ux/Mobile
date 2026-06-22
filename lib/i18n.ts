import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'am' | 'en';

export const translations = {
  am: {
    // App name
    app_name: 'ላክቪው ዲጂታል ኢቁብ',

    // Auth
    login: 'ግባ',
    logout: 'ውጣ',
    register: 'ተመዝገብ',
    phone_number: 'ስልክ ቁጥር',
    password: 'የይለፊያ ቃል',
    confirm_password: 'የይለፊያ ቃል አረጋግጥ',
    full_name: 'ሙሉ ስም',
    email: 'ኢሜይል',
    forgot_password: 'የይለፊያ ቃል ረሱ?',
    no_account: 'መለያ የለዎትም?',
    have_account: 'መለያ አለዎት?',

    // Navigation
    home: 'መነሻ',
    groups: 'ቡድኖች',
    contributions: 'መዋዋል',
    draws: 'ዕጣ',
    profile: 'ግለ መረጃ',
    settings: 'ቅንብሮች',

    // Groups
    weekly_pool: 'ሳምንታዊ ኢቁብ',
    monthly_pool: 'ወርሃዊ ኢቁብ',
    group_name: 'የቡድን ስም',
    contribution_amount: 'መዋጮ መጠን',
    member_capacity: 'የአባላት አቅም',
    join_group: 'ቡድን ተቀላቀል',
    leave_group: 'ቡድን ይዘው',
    active_members: 'ንቁ አባላት',
    draw_schedule: 'የዕጣ መርሃ ግብር',

    // Contributions
    submit_contribution: 'መዋጮ አስገባ',
    payment_slip: 'የክፍያ ተረጋጊያ',
    bank_name: 'የባንክ ስም',
    bank_branch: 'የባንክ ቅርንጫት',
    depositor_name: 'ያለፈው ስም',
    transaction_ref: 'የግብይት ቁጥር',
    amount: 'መጠን',
    payment_date: 'የክፍያ ቀን',
    upload_slip: 'ተረጋጊያ አስገባ',
    submit: 'አስገባ',
    status: 'ሁኔታ',
    approved: 'ተፈቅዶታል',
    rejected: 'ተቀባይነት አላገኘም',
    pending: 'በመጠባበቅ ላይ',
    under_review: 'ንጽጽን በሚቀጥልበት',
    needs_clarification: 'ግልጽ ማድረጊያ ያስፈልጋል',

    // KYC
    kyc_verification: 'KYC ማረጋገጫ',
    kyc_level_1: 'KYC ደረጃ 1',
    kyc_level_2: 'KYC ደረጃ 2',
    kyc_level_3: 'KYC ደረጃ 3',
    national_id: 'ብሄራዊ መታወቂያ',
    selfie: 'ራስን የሚያሳይ ፎቶ',
    bank_account_proof: 'የባንክ መለያ ማረጋገጫ',
    residency_proof: 'የኑሮ ማረጋገጫ',
    upload_document: 'ሰነድ አስገባ',

    // Draws
    upcoming_draw: 'የሚመጣ ዕጣ',
    draw_result: 'የዕጣ ውጤት',
    winner: 'አሸናፊ',
    eligible_members: 'ብቁ አባላት',
    witness_session: 'የምስክር ክፍለ ጊዜ',
    join_witness: 'ምስክር ተቀላቀል',

    // Dashboard
    total_contributions: 'ጠቅላላ መዋጮ',
    active_groups: 'ንቁ ቡድኖች',
    pending_approvals: 'በመጠባበቅ ላይ ያሉ ማጽደቆዎች',
    recent_activity: 'የቅርብ ጊዜ እንቅስቃሴ',

    // Admin
    admin_dashboard: 'የአስተዳዳሪ ዳሽቦርድ',
    verification_queue: 'የማረጋገጫ ዝርዝር',
    approve: 'ፍቀድ',
    reject: 'ከልክል',
    flag_fraud: 'ማጭበብበት አመልክት',
    request_clarification: 'ግልጽ ማድረጊያ ጠይቅ',

    // Settings
    language: 'ቋንቋ',
    notifications: 'ማሳወቂያዎች',
    security: ' 보안',
    about: 'ስለ እኛ',
    help: 'እገዛ',

    // Common
    loading: 'በመጫን ላዋ...',
    error: 'ስህተት',
    success: 'ይህ ተሳክቷል',
    cancel: 'ሰርዝ',
    save: 'አስቀምጥ',
    edit: 'አርትዕ',
    delete: 'ሰርዝ',
    view: 'ተመልከት',
    search: 'ፈልግ',
    filter: 'አጣራ',
    sort: 'መለክት',
    no_data: 'መረጃ የለም',
    retry: 'እንደገና ሞክር',

    // Error messages
    error_generic: 'የሆነ ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።',
    error_network: 'የኢንተርኔት ግንኙነት የለም።',
    error_auth: 'የማረጋገጫ መረጃ ስህተት።',
    error_permission: 'ይህን ለማድረግ ፈቃድ የለዎትም።',

    // Success messages
    success_login: 'በተሳካ ሁኔታ ገቡትባል።',
    success_register: 'መመዝገብዎ ተሳክቷል።',
    success_contribution: 'መዋጮዎ በተሳካ ሁኔታ ተልኳል።',
    success_approval: 'በተሳካ ሁኔታ ተፈቅዷል።',

    // Placeholder
    enter_phone: 'ስልክ ቁጥር ያስገቡ',
    enter_password: 'የይለፊያ ቃል ያስገቡ',
    enter_name: 'ስም ያስገቡ',
    select_bank: 'ባንክ ምረጥ',
    enter_amount: 'መጠን ያስገቡ',
  },
  en: {
    // App name
    app_name: 'Lakeview Digital Equb',

    // Auth
    login: 'Login',
    logout: 'Logout',
    register: 'Register',
    phone_number: 'Phone Number',
    password: 'Password',
    confirm_password: 'Confirm Password',
    full_name: 'Full Name',
    email: 'Email',
    forgot_password: 'Forgot Password?',
    no_account: "Don't have an account?",
    have_account: 'Already have an account?',

    // Navigation
    home: 'Home',
    groups: 'Groups',
    contributions: 'Contributions',
    draws: 'Draws',
    profile: 'Profile',
    settings: 'Settings',

    // Groups
    weekly_pool: 'Weekly Equb',
    monthly_pool: 'Monthly Equb',
    group_name: 'Group Name',
    contribution_amount: 'Contribution Amount',
    member_capacity: 'Member Capacity',
    join_group: 'Join Group',
    leave_group: 'Leave Group',
    active_members: 'Active Members',
    draw_schedule: 'Draw Schedule',

    // Contributions
    submit_contribution: 'Submit Contribution',
    payment_slip: 'Payment Slip',
    bank_name: 'Bank Name',
    bank_branch: 'Bank Branch',
    depositor_name: 'Depositor Name',
    transaction_ref: 'Transaction Reference',
    amount: 'Amount',
    payment_date: 'Payment Date',
    upload_slip: 'Upload Slip',
    submit: 'Submit',
    status: 'Status',
    approved: 'Approved',
    rejected: 'Rejected',
    pending: 'Pending',
    under_review: 'Under Review',
    needs_clarification: 'Needs Clarification',

    // KYC
    kyc_verification: 'KYC Verification',
    kyc_level_1: 'KYC Level 1',
    kyc_level_2: 'KYC Level 2',
    kyc_level_3: 'KYC Level 3',
    national_id: 'National ID',
    selfie: 'Selfie Photo',
    bank_account_proof: 'Bank Account Proof',
    residency_proof: 'Residency Proof',
    upload_document: 'Upload Document',

    // Draws
    upcoming_draw: 'Upcoming Draw',
    draw_result: 'Draw Result',
    winner: 'Winner',
    eligible_members: 'Eligible Members',
    witness_session: 'Witness Session',
    join_witness: 'Join Witness',

    // Dashboard
    total_contributions: 'Total Contributions',
    active_groups: 'Active Groups',
    pending_approvals: 'Pending Approvals',
    recent_activity: 'Recent Activity',

    // Admin
    admin_dashboard: 'Admin Dashboard',
    verification_queue: 'Verification Queue',
    approve: 'Approve',
    reject: 'Reject',
    flag_fraud: 'Flag for Fraud',
    request_clarification: 'Request Clarification',

    // Settings
    language: 'Language',
    notifications: 'Notifications',
    security: 'Security',
    about: 'About',
    help: 'Help',

    // Common
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    view: 'View',
    search: 'Search',
    filter: 'Filter',
    sort: 'Sort',
    no_data: 'No data available',
    retry: 'Retry',

    // Error messages
    error_generic: 'An error occurred. Please try again.',
    error_network: 'No internet connection.',
    error_auth: 'Authentication error.',
    error_permission: 'You do not have permission to do this.',

    // Success messages
    success_login: 'Successfully logged in.',
    success_register: 'Registration successful.',
    success_contribution: 'Your contribution has been submitted successfully.',
    success_approval: 'Successfully approved.',

    // Placeholder
    enter_phone: 'Enter phone number',
    enter_password: 'Enter password',
    enter_name: 'Enter name',
    select_bank: 'Select bank',
    enter_amount: 'Enter amount',
  },
};

const LANGUAGE_KEY = '@lakeview_language';

let currentLanguage: Language = 'am';

export const initializeLanguage = async (): Promise<void> => {
  try {
    const savedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (savedLang === 'am' || savedLang === 'en') {
      currentLanguage = savedLang;
    }
  } catch {
    currentLanguage = 'am';
  }
};

export const getLanguage = (): Language => currentLanguage;

export const setLanguage = async (lang: Language): Promise<void> => {
  currentLanguage = lang;
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);
};

export const t = (key: keyof typeof translations['am']): string => {
  return translations[currentLanguage][key] || key;
};

export const formatCurrency = (amount: number, lang: Language = currentLanguage): string => {
  const formatted = new Intl.NumberFormat(lang === 'am' ? 'am-ET' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `ETB ${formatted}`;
};

export const formatDate = (date: string | Date, lang: Language = currentLanguage): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(lang === 'am' ? 'am-ET' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
};

export const formatTime = (date: string | Date, lang: Language = currentLanguage): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(lang === 'am' ? 'am-ET' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
};

export const formatDateTime = (date: string | Date, lang: Language = currentLanguage): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(lang === 'am' ? 'am-ET' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
};
