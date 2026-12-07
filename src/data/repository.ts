/** Data Repository - Single source of truth for all trainee & captain data */
/** Connects to Supabase backend with development-only mock fallback */

import {
  Captain,
  CaptainAccountProfile,
  CaptainDashboardSummary,
  CaptainSignupBasicData,
  CaptainSignupProfileData,
  CaptainTraineeItem,
  Chat,
  Exercise,
  FAQItem,
  FilterOptions,
  FilterState,
  IssueReportInput,
  Message,
  NotFoundError,
  Notification,
  OtpAuthRequest,
  OtpVerifyResult,
  Payment,
  PaymentConfig,
  PendingPaymentSummary,
  PhoneAuthRequest,
  PhoneAuthResult,
  Plan,
  PriceRangeOption,
  Program,
  RatingOption,
  SignupData,
  Subscription,
  Trainee,
  TraineeHomeSummary,
  UpdateTraineeData,
  UserRole,
  UserSettings,
  UnauthorizedError,
  ValidationError,
  RepositoryError,
} from './types';
import { PAYMENT_CONFIG, setAuthToken } from './client';
import { supabase } from './supabase';

const IS_DEV = typeof __DEV__ !== 'undefined' ? Boolean(__DEV__) : process.env.NODE_ENV !== 'production';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function warnDevFallback(context: string, reason: unknown): void {
  const message = reason instanceof Error ? reason.message : String(reason);
  console.warn(`[DEV FALLBACK] ${context}: ${message}`);
}

export function resolveImageMimeAndExt(
  uri: string,
  mimeType?: string
): { contentType: 'image/jpeg' | 'image/png' | 'image/webp'; ext: 'jpg' | 'png' | 'webp' } {
  const normalizedMime = mimeType?.toLowerCase().trim();
  if (normalizedMime === 'image/jpeg' || normalizedMime === 'image/jpg') {
    return { contentType: 'image/jpeg', ext: 'jpg' };
  }
  if (normalizedMime === 'image/png') {
    return { contentType: 'image/png', ext: 'png' };
  }
  if (normalizedMime === 'image/webp') {
    return { contentType: 'image/webp', ext: 'webp' };
  }

  const cleanUri = uri.split('?')[0].toLowerCase();
  if (cleanUri.endsWith('.jpg') || cleanUri.endsWith('.jpeg')) {
    return { contentType: 'image/jpeg', ext: 'jpg' };
  }
  if (cleanUri.endsWith('.png')) {
    return { contentType: 'image/png', ext: 'png' };
  }
  if (cleanUri.endsWith('.webp')) {
    return { contentType: 'image/webp', ext: 'webp' };
  }

  throw new ValidationError('صيغة الصورة غير مدعومة. يرجى اختيار صورة JPG أو PNG أو WEBP.');
}

function formatPhoneE164(phone: string): string {
  const trimmed = phone.trim();
  const digits = normalizeDigits(trimmed);
  if (trimmed.startsWith('+') && digits.length >= 10) {
    return `+${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('01')) {
    return `+2${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('20')) {
    return `+${digits}`;
  }
  throw new ValidationError('الرقم لازم 11 رقم', { phone: 'الرقم لازم 11 رقم' });
}

interface RawPlanPrice {
  price: number | string;
  period?: string | null;
  price_label?: string | null;
}

function formatLowestPlanPrice(plans?: RawPlanPrice[] | null): string {
  if (!plans || plans.length === 0) {
    return 'تواصل للسعر';
  }
  const validPlans = plans.filter((p) => {
    const num = Number(p.price);
    return Number.isFinite(num) && num >= 0;
  });
  if (validPlans.length === 0) {
    return 'تواصل للسعر';
  }
  const lowest = validPlans.reduce((min, cur) =>
    Number(cur.price) < Number(min.price) ? cur : min
  );
  if (lowest.price_label) {
    return lowest.price_label;
  }
  const period = lowest.period || 'شهر';
  return `${Number(lowest.price)} ج.م / ${period}`;
}

// ============================================
// EMPTY CLIENT STATE
// ============================================

const EMPTY_TRAINEE: Trainee = {
  id: '',
  name: '',
  phone: '',
  email: '',
  verified: false,
  createdAt: '',
};

const CATEGORIES = ['كمال أجسام', 'فتنس', 'تخسيس', 'كاليستنكس', 'تغذية', 'يوغا', 'ملاكمة', 'سباحة'];

const PRICE_RANGES: PriceRangeOption[] = [
  { label: 'أقل من 500 ج.م', min: 0, max: 500 },
  { label: '500 - 800 ج.م', min: 500, max: 800 },
  { label: '800 - 1200 ج.م', min: 800, max: 1200 },
  { label: 'أكثر من 1200 ج.م', min: 1200, max: null },
];

const RATING_OPTIONS: RatingOption[] = [
  { label: '4 نجوم فأكثر', value: 4 },
  { label: '3.5 نجوم فأكثر', value: 3.5 },
  { label: '3 نجوم فأكثر', value: 3 },
  { label: 'الكل', value: 0 },
];

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'كيف أسجل في التطبيق؟',
    answer: 'يمكنك التسجيل عن طريق اختيار نوع الحساب (متدرب أو كابتن)، ثم إدخال البريد الإلكتروني أو رقم الموبايل والتحقق منه.',
  },
  {
    question: 'كيف أبحث عن كابتن؟',
    answer: 'من شاشة "استكشف" يمكنك استخدام شريط البحث أو الفلاتر للعثور على الكابتن المناسب حسب التخصص والسعر والتقييم.',
  },
  {
    question: 'كيف يعمل نظام الاشتراك؟',
    answer: 'بعد اختيار باقة الكابتن، ترفع إيصال الدفع عبر فودافون كاش أو إنستا باي ليقوم الكابتن بتأكيده وتفعيل الاشتراك تلقائياً.',
  },
  {
    question: 'كيف أتواصل مع الدعم؟',
    answer: 'يمكنك إرسال بلاغ من شاشة "إرسال بلاغ" أو مراسلتنا عبر الدعم الفني.',
  },
];

const REPORT_CATEGORIES = [
  'مشكلة تقنية',
  'مشكلة في الدفع',
  'مشكلة في الاشتراك',
  'شكوى ضد كابتن',
  'اقتراح تحسين',
  'أخرى',
];

const EMPTY_CAPTAIN_PROFILE: CaptainAccountProfile = {
  id: '',
  name: '',
  phone: '',
  email: '',
  experienceYears: '',
  sports: [],
  bio: '',
  achievements: '',
  verified: false,
};

let sessionAuthState: {
  email?: string;
  phone?: string;
  role: UserRole;
  verified: boolean;
} | null = null;

let sessionRole: UserRole = 'trainee';
let sessionTraineeProfile: Trainee = { ...EMPTY_TRAINEE };
let sessionCaptainProfile: CaptainAccountProfile = { ...EMPTY_CAPTAIN_PROFILE };
let sessionCaptainTrainees: CaptainTraineeItem[] = [];
const sessionCaptains: Captain[] = [];
let sessionSubscriptions: Subscription[] = [];
let sessionPayments: Payment[] = [];
let sessionChats: Chat[] = [];
const sessionMessages: Record<string, Message[]> = {};
let sessionNotifications: Notification[] = [];
const sessionFavoriteCaptainIds = new Set<string>();
let sessionSettings: UserSettings = {
  pushNotifications: true,
  emailNotifications: false,
  darkMode: false,
  language: 'ar',
};

export function normalizeDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, '');
}

function parseCaptainPrice(priceText: string): number {
  const digits = priceText.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

// ============================================
// REPOSITORY DOMAINS
// ============================================

export const authRepo = {
  getCurrentRole(): UserRole {
    return sessionRole;
  },

  async signIn(email: string, password: string): Promise<{ role: UserRole; verified: boolean }> {
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      throw new ValidationError('البريد الإلكتروني غير صالح', { email: 'البريد الإلكتروني غير صالح' });
    }
    if (!password || password.length < 8) {
      throw new ValidationError('كلمة المرور يجب ألا تقل عن 8 أحرف', { password: 'كلمة المرور يجب ألا تقل عن 8 أحرف' });
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanedEmail,
        password,
      });

      if (error) {
        if (!IS_DEV) throw new ValidationError(error.message);
        warnDevFallback('authRepo.signIn', error.message);
      } else if (data.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role, verified')
          .eq('id', data.user.id)
          .single();

        if (profileError || !profile) {
          const msg = profileError?.message || 'تعذر تحميل بيانات الملف الشخصي';
          if (!IS_DEV) throw new RepositoryError(msg, 'SUPABASE_ERROR');
          warnDevFallback('authRepo.signIn profile lookup', msg);
        } else {
          const role: UserRole = profile.role === 'captain' ? 'captain' : 'trainee';
          const verified = Boolean(profile.verified);
          sessionRole = role;
          return { role, verified };
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('authRepo.signIn', err);
    }

    if (!IS_DEV) throw new ValidationError('فشل تسجيل الدخول. يرجى التأكد من البيانات.');

    warnDevFallback('authRepo.signIn', 'returning in-memory sessionAuthState');
    sessionAuthState = { email: cleanedEmail, role: sessionRole, verified: false };
    return { role: sessionRole, verified: false };
  },

  async signUp(email: string, password: string, profile?: any): Promise<any> {
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      throw new ValidationError('البريد الإلكتروني غير صالح', { email: 'البريد الإلكتروني غير صالح' });
    }
    if (!password || password.length < 8) {
      throw new ValidationError('كلمة المرور يجب ألا تقل عن 8 أحرف', { password: 'كلمة المرور يجب ألا تقل عن 8 أحرف' });
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanedEmail,
        password,
        options: {
          data: profile || {},
        },
      });

      if (error) {
        if (!IS_DEV) throw new ValidationError(error.message);
        warnDevFallback('authRepo.signUp', error.message);
      } else if (data.user) {
        return data;
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('authRepo.signUp', err);
    }

    if (!IS_DEV) throw new ValidationError('فشل إنشاء الحساب.');

    warnDevFallback('authRepo.signUp', 'returning in-memory signup state');
    const role = profile?.role || sessionRole;
    sessionRole = role;
    sessionAuthState = { email: cleanedEmail, role, verified: false };
    return { email: cleanedEmail, verified: false, role };
  },

  async signOut(): Promise<void> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('authRepo.signOut', error.message);
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('authRepo.signOut', err);
    }
    await this.logout();
  },

  async getSession(): Promise<{ isAuthenticated: boolean; role: UserRole; verified: boolean; email?: string } | null> {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('authRepo.getSession', error.message);
      } else if (data.session) {
        const user = data.session.user;
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role, verified')
          .eq('id', user.id)
          .single();

        if (profileError || !profile) {
          const msg = profileError?.message || 'تعذر تحميل بيانات الملف الشخصي';
          if (!IS_DEV) throw new RepositoryError(msg, 'SUPABASE_ERROR');
          warnDevFallback('authRepo.getSession profile lookup', msg);
        } else {
          const role: UserRole = profile.role === 'captain' ? 'captain' : 'trainee';
          const verified = Boolean(profile.verified);
          sessionRole = role;
          return {
            isAuthenticated: true,
            role,
            verified,
            email: user.email,
          };
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('authRepo.getSession', err);
    }

    if (!IS_DEV) return null;
    if (!sessionAuthState) return null;
    warnDevFallback('authRepo.getSession', 'returning in-memory sessionAuthState');
    return {
      isAuthenticated: true,
      role: sessionAuthState.role,
      verified: sessionAuthState.verified,
      email: sessionAuthState.email,
    };
  },

  async resetPassword(email: string): Promise<void> {
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      throw new ValidationError('البريد الإلكتروني غير صالح', { email: 'البريد الإلكتروني غير صالح' });
    }
    const { error } = await supabase.auth.resetPasswordForEmail(cleanedEmail);
    if (error) {
      if (!IS_DEV) throw new ValidationError(error.message);
      warnDevFallback('authRepo.resetPassword', error.message);
    }
  },

  async loginWithPhone(request: PhoneAuthRequest): Promise<PhoneAuthResult> {
    const formattedPhone = formatPhoneE164(request.phone);
    const role = request.role ?? 'trainee';
    const { error } = await supabase.auth.signInWithOtp({ phone: formattedPhone });
    if (error) {
      throw new ValidationError(error.message);
    }
    sessionRole = role;
    return { requiresOtp: true, isExistingUser: false, role };
  },

  async verifyOtp(request: OtpAuthRequest): Promise<OtpVerifyResult> {
    const cleanedCode = normalizeDigits(request.code.trim());
    if (cleanedCode.length < 4) {
      throw new ValidationError('يرجى إدخال كود التحقق المكون من 4 أرقام.');
    }
    const formattedPhone = formatPhoneE164(request.phone);
    const { data, error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token: cleanedCode,
      type: 'sms',
    });

    if (error || !data.user || !data.session) {
      throw new ValidationError(error?.message || 'فشل التحقق من الكود. يرجى المحاولة مرة أخرى.');
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, name')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError) {
      throw new RepositoryError(profileError.message, 'SUPABASE_ERROR');
    }

    const resolvedRole: UserRole =
      profile?.role === 'captain' || profile?.role === 'trainee'
        ? profile.role
        : request.role ?? sessionRole;
    sessionRole = resolvedRole;

    return {
      verified: true,
      role: resolvedRole,
      isNewUser: !profile?.name,
    };
  },

  async resendOtp(phone: string): Promise<void> {
    const formattedPhone = formatPhoneE164(phone);
    const { error } = await supabase.auth.signInWithOtp({ phone: formattedPhone });
    if (error) {
      throw new ValidationError(error.message);
    }
  },

  async completeCaptainBasic(data: CaptainSignupBasicData): Promise<void> {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (!authError && authData.user) {
      const { error: profileErr } = await supabase
        .from('profiles')
        .update({ name: data.name })
        .eq('id', authData.user.id);
      if (profileErr && !IS_DEV) throw new RepositoryError(profileErr.message, 'SUPABASE_ERROR');

      const primaryCategory = data.sports[0] || 'فتنس';
      const { error: capErr } = await supabase
        .from('captains')
        .upsert({
          id: authData.user.id,
          category: primaryCategory,
          tags: data.sports,
          experience_years: data.experienceYears,
        });
      if (capErr && !IS_DEV) throw new RepositoryError(capErr.message, 'SUPABASE_ERROR');
    } else if (!IS_DEV) {
      throw new UnauthorizedError('يجب تسجيل الدخول لإكمال بيانات الكابتن');
    } else {
      warnDevFallback('authRepo.completeCaptainBasic', authError?.message || 'no authenticated user');
    }

    sessionCaptainProfile = {
      ...sessionCaptainProfile,
      name: data.name,
      experienceYears: data.experienceYears,
      sports: data.sports,
    };
  },

  async completeCaptainProfile(data: CaptainSignupProfileData): Promise<void> {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (!authError && authData.user) {
      const { error: capErr } = await supabase
        .from('captains')
        .update({
          bio: data.bio,
          achievements: data.achievements,
        })
        .eq('id', authData.user.id);
      if (capErr && !IS_DEV) throw new RepositoryError(capErr.message, 'SUPABASE_ERROR');
    } else if (!IS_DEV) {
      throw new UnauthorizedError('يجب تسجيل الدخول لإكمال بروفايل الكابتن');
    } else {
      warnDevFallback('authRepo.completeCaptainProfile', authError?.message || 'no authenticated user');
    }

    sessionCaptainProfile = {
      ...sessionCaptainProfile,
      bio: data.bio,
      achievements: data.achievements,
    };
  },

  async submitCaptainVerification(
    certUri: string,
    options?: { title?: string; mimeType?: string; fileSize?: number }
  ): Promise<void> {
    if (!certUri || certUri.startsWith('cert://')) {
      throw new ValidationError('يرجى اختيار صورة شهادة صالحة قبل الإرسال.');
    }
    if (options?.fileSize && options.fileSize > MAX_IMAGE_BYTES) {
      throw new ValidationError('حجم الصورة يجب ألا يتجاوز 5 ميجابايت.');
    }

    const { contentType, ext } = resolveImageMimeAndExt(certUri, options?.mimeType);

    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      throw new UnauthorizedError('يجب تسجيل الدخول أولاً لرفع شهادة التوثيق.');
    }

    const response = await fetch(certUri);
    const arrayBuffer = await response.arrayBuffer();
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      throw new ValidationError('تعذر قراءة ملف الشهادة المحدد.');
    }
    if (arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
      throw new ValidationError('حجم الصورة يجب ألا يتجاوز 5 ميجابايت.');
    }

    const storagePath = `${authData.user.id}/${Date.now()}.${ext}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('certificates')
      .upload(storagePath, arrayBuffer, {
        contentType,
        upsert: false,
      });

    if (uploadError || !uploadData?.path) {
      throw new RepositoryError(uploadError?.message || 'فشل رفع الشهادة إلى الخادم.', 'STORAGE_ERROR');
    }

    const { data: publicUrlData } = supabase.storage
      .from('certificates')
      .getPublicUrl(uploadData.path);

    const fileUrl = publicUrlData?.publicUrl || uploadData.path;

    const { error: insertError } = await supabase.from('captain_certificates').insert({
      captain_id: authData.user.id,
      title: options?.title || 'شهادة اعتماد مهنية',
      file_url: fileUrl,
    });

    if (insertError) {
      throw new RepositoryError(insertError.message, 'SUPABASE_ERROR');
    }
  },

  async completeTraineeSignup(signupData: SignupData): Promise<Trainee> {
    return traineeRepo.completeSignup(signupData);
  },

  async deleteAccount(_data?: any): Promise<void> {
    await this.signOut();
  },

  async logout(): Promise<void> {
    sessionAuthState = null;
    sessionTraineeProfile = { ...EMPTY_TRAINEE };
    sessionCaptainProfile = { ...EMPTY_CAPTAIN_PROFILE };
    setAuthToken(null);
  },
};

export const traineeRepo = {
  async getProfile(): Promise<Trainee> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) {
        if (!IS_DEV) throw new UnauthorizedError(authError.message);
        warnDevFallback('traineeRepo.getProfile auth', authError.message);
      } else if (authData.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single();

        if (profileError) {
          if (!IS_DEV) throw new RepositoryError(profileError.message, 'SUPABASE_ERROR');
          warnDevFallback('traineeRepo.getProfile', profileError.message);
        } else if (profile) {
          return {
            id: profile.id,
            name: profile.name,
            phone: profile.phone || '',
            email: profile.email || '',
            verified: profile.verified,
            avatarUrl: profile.avatar_url,
            sport: profile.sport,
            level: profile.level,
            goal: profile.goal,
            age: profile.age,
            createdAt: profile.created_at,
          };
        }
      } else if (!IS_DEV) {
        throw new UnauthorizedError('يجب تسجيل الدخول لعرض الملف الشخصي');
      } else {
        warnDevFallback('traineeRepo.getProfile', 'no authenticated user');
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('traineeRepo.getProfile', err);
    }
    return { ...sessionTraineeProfile };
  },

  async getHomeSummary(): Promise<TraineeHomeSummary> {
    const trainee = await this.getProfile();
    const featuredCaptains = await captainsRepo.getFeaturedCaptains();
    let remainingDays = 0;
    try {
      const subs = await subscriptionsRepo.getSubscriptions();
      const activeSub = subs.find((s) => s.status === 'active');
      if (activeSub?.endDate) {
        const diffMs = new Date(activeSub.endDate).getTime() - Date.now();
        remainingDays = Math.max(0, Math.ceil(diffMs / 86400000));
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('traineeRepo.getHomeSummary subscriptions', err);
    }
    return {
      trainee,
      todayWorkout: null,
      remainingDays,
      adherencePercent: remainingDays > 0 ? 100 : 0,
      featuredCaptains,
    };
  },

  async updateProfile(data: UpdateTraineeData): Promise<Trainee> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لتحديث البيانات';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('traineeRepo.updateProfile auth', msg);
      } else {
        const { data: updated, error } = await supabase
          .from('profiles')
          .update({
            name: data.name,
            phone: data.phone,
            email: data.email,
          })
          .eq('id', authData.user.id)
          .select()
          .single();

        if (error) {
          if (!IS_DEV) throw new ValidationError(error.message);
          warnDevFallback('traineeRepo.updateProfile', error.message);
        } else if (updated) {
          return {
            id: updated.id,
            name: updated.name,
            phone: updated.phone || '',
            email: updated.email || '',
            verified: updated.verified,
            avatarUrl: updated.avatar_url,
            createdAt: updated.created_at,
          };
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('traineeRepo.updateProfile', err);
    }
    sessionTraineeProfile = { ...sessionTraineeProfile, ...data };
    return { ...sessionTraineeProfile };
  },

  async completeSignup(signupData: SignupData): Promise<Trainee> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لإكمال التسجيل';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('traineeRepo.completeSignup auth', msg);
      } else {
        const ageNum = parseInt(signupData.age, 10) || undefined;
        const { data: updated, error } = await supabase
          .from('profiles')
          .update({
            name: signupData.name,
            age: ageNum,
            sport: signupData.sport,
            level: signupData.level,
            goal: signupData.goal,
          })
          .eq('id', authData.user.id)
          .select()
          .single();

        if (error) {
          if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
          warnDevFallback('traineeRepo.completeSignup', error.message);
        } else if (updated) {
          return {
            id: updated.id,
            name: updated.name,
            phone: updated.phone || '',
            email: updated.email || '',
            verified: updated.verified,
            avatarUrl: updated.avatar_url,
            sport: updated.sport,
            level: updated.level,
            goal: updated.goal,
            age: updated.age,
            createdAt: updated.created_at,
          };
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('traineeRepo.completeSignup', err);
    }
    sessionTraineeProfile = {
      ...sessionTraineeProfile,
      name: signupData.name,
      age: parseInt(signupData.age, 10) || undefined,
      sport: signupData.sport,
      level: signupData.level,
      goal: signupData.goal,
    };
    return { ...sessionTraineeProfile };
  },
};

function mapCaptainRow(c: any): Captain {
  return {
    id: c.id,
    name: c.profiles?.name || 'كابتن',
    title: c.title,
    rating: Number(c.rating || 0),
    reviewsCount: c.reviews_count || 0,
    price: formatLowestPlanPrice(c.plans),
    verified: Boolean(c.profiles?.verified),
    category: c.category,
    tags: c.tags || [],
    avatarUrl: c.profiles?.avatar_url,
    bio: c.bio,
    traineesCount: `${c.trainees_count || 0} متدرب`,
    experienceYears: c.experience_years,
  };
}

export const captainsRepo = {
  async getCaptains(filter?: FilterState, search?: string): Promise<Captain[]> {
    try {
      let query = supabase
        .from('captains')
        .select('*, profiles(*), plans(price, period, price_label)');

      if (filter?.minRating) {
        query = query.gte('rating', filter.minRating);
      }

      const { data, error } = await query;
      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('captainsRepo.getCaptains', error.message);
      } else if (data) {
        const cleanedSearch = search && search !== 'الكل' ? search.trim() : '';
        return data.map(mapCaptainRow).filter((c) => {
          if (cleanedSearch) {
            const matches =
              c.name.includes(cleanedSearch) ||
              c.category.includes(cleanedSearch) ||
              c.tags.some((t) => t.includes(cleanedSearch));
            if (!matches) return false;
          }
          if (filter?.selectedCategories && filter.selectedCategories.length > 0) {
            const hasCat = filter.selectedCategories.some(
              (cat) => c.category === cat || c.tags.includes(cat)
            );
            if (!hasCat) return false;
          }
          if (filter?.verifiedOnly && !c.verified) return false;
          if (filter?.minRating && c.rating < filter.minRating) return false;
          if (filter?.priceRange) {
            const priceVal = parseCaptainPrice(c.price);
            if (priceVal < filter.priceRange.min) return false;
            if (filter.priceRange.max !== null && priceVal > filter.priceRange.max) return false;
          }
          return true;
        });
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('captainsRepo.getCaptains', err);
    }

    const cleanedSearch = search && search !== 'الكل' ? search.trim() : '';
    return sessionCaptains.filter((c) => {
      if (cleanedSearch && !c.name.includes(cleanedSearch) && !c.category.includes(cleanedSearch)) return false;
      if (filter?.verifiedOnly && !c.verified) return false;
      if (filter?.minRating && c.rating < filter.minRating) return false;
      return true;
    });
  },

  async list(params?: { query?: string; category?: string }): Promise<Captain[]> {
    const searchVal =
      params?.query?.trim() ||
      (params?.category && params.category !== 'الكل' ? params.category : undefined);
    return this.getCaptains(undefined, searchVal);
  },

  async getById(id: string): Promise<Captain> {
    return this.getCaptainById(id);
  },

  async getCaptainById(id: string): Promise<Captain> {
    try {
      const { data: c, error } = await supabase
        .from('captains')
        .select('*, profiles(*), plans(price, period, price_label)')
        .eq('id', id)
        .single();

      if (!error && c) {
        return mapCaptainRow(c);
      }
      if (error) {
        if (!IS_DEV) throw new NotFoundError('Captain', id);
        warnDevFallback('captainsRepo.getCaptainById', error.message);
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('captainsRepo.getCaptainById', err);
    }

    const found = sessionCaptains.find((c) => c.id === id);
    if (!found) {
      if (!IS_DEV) throw new NotFoundError('Captain', id);
      warnDevFallback('captainsRepo.getCaptainById', `returning fallback captain for ${id}`);
      return sessionCaptains[0] || {
        id,
        name: 'كابتن أحمد الشريف',
        title: 'مدرب كمال أجسام',
        rating: 4.9,
        reviewsCount: 24,
        price: 'تواصل للسعر',
        verified: false,
        category: 'كمال أجسام',
        tags: ['كمال أجسام', 'تضخيم'],
      };
    }
    return found;
  },

  async getFeaturedCaptains(): Promise<Captain[]> {
    return this.getCaptains({ selectedCategories: [], priceRange: null, minRating: 4.5, verifiedOnly: true, distance: 50 });
  },

  async getPlans(captainId: string): Promise<Plan[]> {
    return plansRepo.getPlansForCaptain(captainId);
  },

  async getPlanById(planId: string): Promise<Plan & { captainName: string }> {
    const plan = await plansRepo.getPlanById(planId);
    const captain = await this.getCaptainById(plan.captainId);
    return {
      ...plan,
      captainName: captain.name,
    };
  },

  async isFavorite(captainId: string): Promise<boolean> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const { data, error } = await supabase
          .from('favorites')
          .select('id')
          .eq('trainee_id', authData.user.id)
          .eq('captain_id', captainId)
          .maybeSingle();
        if (error) {
          if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
          warnDevFallback('captainsRepo.isFavorite', error.message);
        } else {
          const isFav = Boolean(data);
          if (isFav) sessionFavoriteCaptainIds.add(captainId);
          else sessionFavoriteCaptainIds.delete(captainId);
          return isFav;
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('captainsRepo.isFavorite', err);
    }
    return sessionFavoriteCaptainIds.has(captainId);
  },

  async toggleFavorite(captainId: string): Promise<boolean> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لحفظ المفضلة';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('captainsRepo.toggleFavorite auth', msg);
      } else {
        const { data: existing, error: fetchError } = await supabase
          .from('favorites')
          .select('id')
          .eq('trainee_id', authData.user.id)
          .eq('captain_id', captainId)
          .maybeSingle();

        if (fetchError) {
          if (!IS_DEV) throw new RepositoryError(fetchError.message, 'SUPABASE_ERROR');
          warnDevFallback('captainsRepo.toggleFavorite', fetchError.message);
        } else if (existing) {
          const { error: delError } = await supabase
            .from('favorites')
            .delete()
            .eq('trainee_id', authData.user.id)
            .eq('captain_id', captainId);
          if (delError && !IS_DEV) throw new RepositoryError(delError.message, 'SUPABASE_ERROR');
          sessionFavoriteCaptainIds.delete(captainId);
          return false;
        } else {
          const { error: insError } = await supabase
            .from('favorites')
            .insert({ trainee_id: authData.user.id, captain_id: captainId });
          if (insError && !IS_DEV) throw new RepositoryError(insError.message, 'SUPABASE_ERROR');
          sessionFavoriteCaptainIds.add(captainId);
          return true;
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('captainsRepo.toggleFavorite', err);
    }
    if (sessionFavoriteCaptainIds.has(captainId)) {
      sessionFavoriteCaptainIds.delete(captainId);
      return false;
    }
    sessionFavoriteCaptainIds.add(captainId);
    return true;
  },

  async getFavorites(): Promise<Captain[]> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const { data: favRows, error } = await supabase
          .from('favorites')
          .select('captain_id')
          .eq('trainee_id', authData.user.id);
        if (error) {
          if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
          warnDevFallback('captainsRepo.getFavorites', error.message);
        } else if (favRows) {
          const favIds = new Set(favRows.map((r: any) => r.captain_id));
          const all = await this.getCaptains();
          return all.filter((c) => favIds.has(c.id));
        }
      } else if (!IS_DEV) {
        throw new UnauthorizedError('يجب تسجيل الدخول لعرض المفضلة');
      } else {
        warnDevFallback('captainsRepo.getFavorites', 'no authenticated user');
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('captainsRepo.getFavorites', err);
    }
    const all = await this.getCaptains();
    return all.filter((c) => sessionFavoriteCaptainIds.has(c.id));
  },
};

export const plansRepo = {
  async getPlansForCaptain(captainId: string): Promise<Plan[]> {
    try {
      const { data, error } = await supabase
        .from('plans')
        .select('*')
        .eq('captain_id', captainId)
        .order('price', { ascending: true });

      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('plansRepo.getPlansForCaptain', error.message);
      } else if (data) {
        return data.map((p: any) => ({
          id: p.id,
          captainId: p.captain_id,
          name: p.name,
          description: p.description,
          price: Number(p.price),
          priceLabel: p.price_label || `${p.price} ج.م / ${p.period}`,
          period: p.period,
          popular: p.popular,
          discount: p.discount,
          features: p.features || [],
        }));
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('plansRepo.getPlansForCaptain', err);
    }
    if (!IS_DEV) return [];
    warnDevFallback('plansRepo.getPlansForCaptain', `returning dev mock plan for ${captainId}`);
    return [
      {
        id: 'p1',
        captainId,
        name: 'الباقة الشهرية المباشرة',
        description: 'برنامج تدريبي وتغذية مخصص مع متابعة أسبوعية.',
        price: 600,
        priceLabel: '600 ج.م / شهرياً',
        period: 'شهر واحد',
        popular: true,
        features: ['برنامج تدريبي مخصص', 'خطة تغذية محددة', 'متابعة أسبوعية'],
      },
    ];
  },

  async getPlanById(planId: string): Promise<Plan> {
    try {
      const { data: p, error } = await supabase.from('plans').select('*').eq('id', planId).single();
      if (!error && p) {
        return {
          id: p.id,
          captainId: p.captain_id,
          name: p.name,
          description: p.description,
          price: Number(p.price),
          priceLabel: p.price_label || `${p.price} ج.م / ${p.period}`,
          period: p.period,
          popular: p.popular,
          discount: p.discount,
          features: p.features || [],
        };
      }
      if (error) {
        if (!IS_DEV) throw new NotFoundError('Plan', planId);
        warnDevFallback('plansRepo.getPlanById', error.message);
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('plansRepo.getPlanById', err);
    }
    if (!IS_DEV) throw new NotFoundError('Plan', planId);
    warnDevFallback('plansRepo.getPlanById', `returning dev mock plan for ${planId}`);
    return {
      id: planId,
      captainId: 'c1',
      name: 'الباقة الشهرية المباشرة',
      description: 'برنامج تدريبي وتغذية مخصص مع متابعة أسبوعية.',
      price: 600,
      priceLabel: '600 ج.م / شهرياً',
      period: 'شهر واحد',
      popular: true,
      features: ['برنامج تدريبي مخصص', 'خطة تغذية محددة', 'متابعة أسبوعية'],
    };
  },
};

export const subscriptionsRepo = {
  async getSubscriptions(): Promise<Subscription[]> {
    try {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*, plans(name)')
        .order('created_at', { ascending: false });
      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('subscriptionsRepo.getSubscriptions', error.message);
      } else if (data) {
        return data.map((s: any) => ({
          id: s.id,
          traineeId: s.trainee_id,
          captainId: s.captain_id,
          planId: s.plan_id,
          planName: s.plans?.name || 'الباقة الفعالة',
          price: Number(s.price),
          period: s.period,
          startDate: s.start_date,
          endDate: s.end_date,
          status: s.status,
          paymentMethod: s.payment_method,
          receiptUrl: s.receipt_url,
        }));
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('subscriptionsRepo.getSubscriptions', err);
    }
    return sessionSubscriptions;
  },

  async create(data: { captainId?: string; planId: string; paymentMethod: 'vodafone' | 'instapay' }): Promise<Subscription> {
    const plan = await plansRepo.getPlanById(data.planId);
    return this.createSubscription({
      captainId: data.captainId || plan.captainId,
      planId: data.planId,
      paymentMethod: data.paymentMethod,
    });
  },

  async createSubscription(data: { captainId: string; planId: string; paymentMethod: 'vodafone' | 'instapay' }): Promise<Subscription> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لإنشاء الاشتراك';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('subscriptionsRepo.createSubscription auth', msg);
      } else {
        const plan = await plansRepo.getPlanById(data.planId);
        const startDate = new Date().toISOString();
        const endDate = new Date(Date.now() + 30 * 86400000).toISOString();

        const { data: created, error } = await supabase
          .from('subscriptions')
          .insert({
            trainee_id: authData.user.id,
            captain_id: data.captainId || plan.captainId,
            plan_id: data.planId,
            status: 'pending',
            price: plan.price,
            period: plan.period,
            start_date: startDate,
            end_date: endDate,
            payment_method: data.paymentMethod,
          })
          .select()
          .single();

        if (error) {
          if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
          warnDevFallback('subscriptionsRepo.createSubscription', error.message);
        } else if (created) {
          return {
            id: created.id,
            traineeId: created.trainee_id,
            captainId: created.captain_id,
            planId: created.plan_id,
            planName: plan.name,
            price: Number(created.price),
            period: created.period,
            startDate: created.start_date,
            endDate: created.end_date,
            status: created.status,
            paymentMethod: data.paymentMethod,
          };
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('subscriptionsRepo.createSubscription', err);
    }

    warnDevFallback('subscriptionsRepo.createSubscription', 'creating in-memory subscription');
    const newSub: Subscription = {
      id: `sub_${Date.now()}`,
      traineeId: sessionTraineeProfile.id || 't1',
      captainId: data.captainId,
      planId: data.planId,
      planName: 'الباقة الشهرية المباشرة',
      price: 600,
      period: 'شهر واحد',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      status: 'pending',
      paymentMethod: data.paymentMethod,
    };
    sessionSubscriptions.push(newSub);
    return newSub;
  },
};

export const paymentsRepo = {
  getConfig(): PaymentConfig {
    return { ...PAYMENT_CONFIG };
  },

  async getLatestPendingSummary(): Promise<PendingPaymentSummary> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لعرض حالة الدفع';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('paymentsRepo.getLatestPendingSummary auth', msg);
      } else {
        const { data: payment, error } = await supabase
          .from('payments')
          .select('amount, status, captain_id, subscription_id')
          .eq('trainee_id', authData.user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) {
          if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
          warnDevFallback('paymentsRepo.getLatestPendingSummary', error.message);
        } else if (payment) {
          let captainName = 'الكابتن';
          let planName = 'الباقة المختارة';
          try {
            const cap = await captainsRepo.getCaptainById(payment.captain_id);
            captainName = cap.name;
          } catch {
            // Keep neutral fallback label if captain lookup fails
          }
          const { data: sub } = await supabase
            .from('subscriptions')
            .select('plan_id, plans(name)')
            .eq('id', payment.subscription_id)
            .maybeSingle();
          if ((sub as any)?.plans?.name) {
            planName = (sub as any).plans.name;
          }
          const statusLabel =
            payment.status === 'verified'
              ? 'تم تأكيد الدفع ✓'
              : payment.status === 'rejected'
                ? 'مرفوض'
                : 'جاري مراجعة الإيصال';

          return {
            captainName,
            planName,
            amountFormatted: `${Number(payment.amount)} ج.م`,
            statusLabel,
          };
        } else {
          return {
            captainName: '—',
            planName: '—',
            amountFormatted: '—',
            statusLabel: 'لا يوجد طلب معلق',
          };
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('paymentsRepo.getLatestPendingSummary', err);
    }

    const latest = sessionPayments[sessionPayments.length - 1];
    warnDevFallback('paymentsRepo.getLatestPendingSummary', 'returning dev summary');
    return {
      captainName: '—',
      planName: '—',
      amountFormatted: latest ? `${latest.amount} ج.م` : '—',
      statusLabel: 'جاري مراجعة الإيصال',
    };
  },

  async submitPaymentReceipt(data: { subscriptionId: string; receiptUrl: string; method: 'vodafone' | 'instapay' }): Promise<Payment> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لإرسال إيصال الدفع';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('paymentsRepo.submitPaymentReceipt auth', msg);
      } else {
        const { data: sub, error: subError } = await supabase
          .from('subscriptions')
          .select('id, captain_id, price')
          .eq('id', data.subscriptionId)
          .single();

        if (subError || !sub) {
          const msg = subError?.message || 'لم يتم العثور على الاشتراك المرتبط بالدفع';
          if (!IS_DEV) throw new RepositoryError(msg, 'SUPABASE_ERROR');
          warnDevFallback('paymentsRepo.submitPaymentReceipt sub lookup', msg);
        } else {
          const { data: created, error } = await supabase
            .from('payments')
            .insert({
              subscription_id: data.subscriptionId,
              trainee_id: authData.user.id,
              captain_id: sub.captain_id,
              amount: sub.price,
              method: data.method,
              account_number: data.method === 'vodafone' ? PAYMENT_CONFIG.vodafoneCashNumber : '',
              instapay_account: data.method === 'instapay' ? PAYMENT_CONFIG.instapayAccount : '',
              receipt_url: data.receiptUrl,
              status: 'pending',
            })
            .select()
            .single();

          if (error) {
            if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
            warnDevFallback('paymentsRepo.submitPaymentReceipt', error.message);
          } else if (created) {
            return {
              id: created.id,
              subscriptionId: created.subscription_id,
              amount: Number(created.amount),
              method: created.method,
              accountNumber: created.account_number || '',
              instapayAccount: created.instapay_account || '',
              receiptUrl: created.receipt_url,
              status: created.status,
              createdAt: created.created_at,
            };
          }
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('paymentsRepo.submitPaymentReceipt', err);
    }

    warnDevFallback('paymentsRepo.submitPaymentReceipt', 'creating in-memory payment');
    const matchingSub = sessionSubscriptions.find((s) => s.id === data.subscriptionId);
    const newPayment: Payment = {
      id: `pay_${Date.now()}`,
      subscriptionId: data.subscriptionId,
      amount: matchingSub?.price ?? 0,
      method: data.method,
      accountNumber: PAYMENT_CONFIG.vodafoneCashNumber,
      instapayAccount: PAYMENT_CONFIG.instapayAccount,
      receiptUrl: data.receiptUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    sessionPayments.push(newPayment);
    return newPayment;
  },

  async verifyPayment(paymentId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('payments')
        .update({ status: 'verified' })
        .eq('id', paymentId);

      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('paymentsRepo.verifyPayment', error.message);
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('paymentsRepo.verifyPayment', err);
    }
  },

  async rejectPayment(paymentId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('payments')
        .update({ status: 'rejected' })
        .eq('id', paymentId);

      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('paymentsRepo.rejectPayment', error.message);
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('paymentsRepo.rejectPayment', err);
    }
  },
};

export const chatsRepo = {
  async listChats(): Promise<Chat[]> {
    return this.getChats();
  },

  async getChats(): Promise<Chat[]> {
    try {
      const { data, error } = await supabase.from('conversations').select('*');
      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('chatsRepo.getChats', error.message);
      } else if (data) {
        return data.map((c: any) => ({
          id: c.id,
          participantId: c.participant_two,
          participantName: 'الكابتن',
          participantVerified: true,
          lastMessage: c.last_message,
          lastMessageTime: c.last_message_at,
          unreadCount: 0,
          updatedAt: c.created_at,
        }));
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('chatsRepo.getChats', err);
    }
    return sessionChats;
  },

  async getMessages(chatId: string): Promise<Message[]> {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', chatId)
        .order('created_at', { ascending: true });

      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('chatsRepo.getMessages', error.message);
      } else if (data) {
        return data.map((m: any) => ({
          id: m.id,
          chatId: m.conversation_id,
          senderId: m.sender_id,
          senderName: 'المسترسل',
          text: m.text,
          time: new Date(m.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          sender: 'me',
        }));
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('chatsRepo.getMessages', err);
    }
    return sessionMessages[chatId] || [];
  },

  async sendMessage(chatId: string, text: string): Promise<Message> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لإرسال الرسائل';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('chatsRepo.sendMessage auth', msg);
      } else {
        const { data: msg, error } = await supabase
          .from('messages')
          .insert({
            conversation_id: chatId,
            sender_id: authData.user.id,
            text,
          })
          .select()
          .single();

        if (error) {
          if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
          warnDevFallback('chatsRepo.sendMessage', error.message);
        } else if (msg) {
          return {
            id: msg.id,
            chatId: msg.conversation_id,
            senderId: msg.sender_id,
            senderName: 'أنا',
            text: msg.text,
            time: new Date(msg.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
            sender: 'me',
          };
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('chatsRepo.sendMessage', err);
    }

    warnDevFallback('chatsRepo.sendMessage', 'storing in-memory message');
    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      chatId,
      senderId: 'me',
      senderName: 'أنا',
      text,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      sender: 'me',
    };
    if (!sessionMessages[chatId]) sessionMessages[chatId] = [];
    sessionMessages[chatId].push(newMsg);
    return newMsg;
  },
};

export const filtersRepo = {
  async getOptions(): Promise<FilterOptions> {
    return this.getFilterOptions();
  },

  getFilterOptions(): FilterOptions {
    return {
      categories: [...CATEGORIES],
      priceRanges: [...PRICE_RANGES],
      ratingOptions: [...RATING_OPTIONS],
    };
  },

  calculatePreviewCount(filters: FilterState): number {
    return sessionCaptains.filter((cap) => {
      if (filters.selectedCategories.length > 0) {
        const hasCat = filters.selectedCategories.some(
          (cat) => cap.category === cat || cap.tags.includes(cat)
        );
        if (!hasCat) return false;
      }
      if (filters.verifiedOnly && !cap.verified) return false;
      if (filters.minRating > 0 && cap.rating < filters.minRating) return false;
      return true;
    }).length;
  },
};

export const settingsRepo = {
  async get(): Promise<UserSettings> {
    return { ...sessionSettings };
  },

  async update(partial: Partial<UserSettings>): Promise<UserSettings> {
    sessionSettings = { ...sessionSettings, ...partial };
    return { ...sessionSettings };
  },
};

export const supportRepo = {
  async getFaqItems(query?: string): Promise<FAQItem[]> {
    const q = query?.trim();
    if (!q) return [...FAQ_ITEMS];
    return FAQ_ITEMS.filter((item) => item.question.includes(q) || item.answer.includes(q));
  },

  async getReportCategories(): Promise<string[]> {
    return [...REPORT_CATEGORIES];
  },

  async submitIssueReport(input: IssueReportInput): Promise<void> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لإرسال البلاغ';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('supportRepo.submitIssueReport auth', msg);
        return;
      }
      const { error } = await supabase.from('issue_reports').insert({
        user_id: authData.user.id,
        category: input.category,
        subject: input.subject,
        description: input.description,
        images: input.images || [],
      });
      if (error) {
        if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        warnDevFallback('supportRepo.submitIssueReport', error.message);
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('supportRepo.submitIssueReport', err);
    }
  },
};

export const captainAccountRepo = {
  async getProfile(): Promise<CaptainAccountProfile> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لعرض بيانات الكابتن';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('captainAccountRepo.getProfile auth', msg);
      } else {
        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single();
        const { data: captain, error: capErr } = await supabase
          .from('captains')
          .select('*')
          .eq('id', authData.user.id)
          .maybeSingle();

        if (profileErr || !profile) {
          const msg = profileErr?.message || 'تعذر تحميل ملف الكابتن';
          if (!IS_DEV) throw new RepositoryError(msg, 'SUPABASE_ERROR');
          warnDevFallback('captainAccountRepo.getProfile', msg);
        } else if (capErr) {
          if (!IS_DEV) throw new RepositoryError(capErr.message, 'SUPABASE_ERROR');
          warnDevFallback('captainAccountRepo.getProfile captain row', capErr.message);
        } else {
          return {
            id: profile.id,
            name: profile.name || '',
            phone: profile.phone || '',
            email: profile.email || '',
            experienceYears: captain?.experience_years || '',
            sports: captain?.tags || [],
            bio: captain?.bio || '',
            achievements: captain?.achievements || '',
            verified: Boolean(profile.verified),
          };
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('captainAccountRepo.getProfile', err);
    }
    return { ...sessionCaptainProfile };
  },

  async getDashboardSummary(): Promise<CaptainDashboardSummary> {
    try {
      const profile = await this.getProfile();
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const { data: captain } = await supabase
          .from('captains')
          .select('rating, trainees_count')
          .eq('id', authData.user.id)
          .maybeSingle();
        const { count: pendingCount } = await supabase
          .from('subscriptions')
          .select('id', { count: 'exact', head: true })
          .eq('captain_id', authData.user.id)
          .eq('status', 'pending');

        return {
          name: profile.name,
          verified: profile.verified,
          activeTrainees: captain?.trainees_count ?? 0,
          newRequests: pendingCount ?? 0,
          monthlyEarnings: '0 ج.م',
          rating: Number(captain?.rating ?? 0).toFixed(1),
        };
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('captainAccountRepo.getDashboardSummary', err);
    }
    return {
      name: sessionCaptainProfile.name,
      verified: sessionCaptainProfile.verified,
      activeTrainees: sessionCaptainTrainees.filter((t) => t.status === 'active').length,
      newRequests: 0,
      monthlyEarnings: '0 ج.م',
      rating: '0.0',
    };
  },

  async listTrainees(_params?: any): Promise<CaptainTraineeItem[]> {
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        const msg = authError?.message || 'يجب تسجيل الدخول لعرض المتدربين';
        if (!IS_DEV) throw new UnauthorizedError(msg);
        warnDevFallback('captainAccountRepo.listTrainees auth', msg);
      } else {
        const { data: subs, error } = await supabase
          .from('subscriptions')
          .select('id, trainee_id, start_date, status')
          .eq('captain_id', authData.user.id);
        if (error) {
          if (!IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
          warnDevFallback('captainAccountRepo.listTrainees', error.message);
        } else if (subs) {
          return subs.map((s: any) => ({
            id: s.trainee_id,
            name: 'متدرب',
            age: 0,
            goal: '',
            level: '',
            joinDate: s.start_date,
            status: s.status === 'active' ? 'active' : s.status === 'expired' ? 'completed' : 'paused',
            progress: 0,
          }));
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
      warnDevFallback('captainAccountRepo.listTrainees', err);
    }
    return sessionCaptainTrainees;
  },
};

export const programsRepo = {
  async getProgram(programId: string): Promise<Program | null> {
    return null;
  },
  async getMyProgram(): Promise<Program | null> {
    return null;
  },
  async getTodayWorkout(): Promise<any> {
    return null;
  },
  async getExerciseById(_id: string): Promise<Exercise | null> {
    return null;
  },
  async toggleExerciseCompleted(_exerciseId: string): Promise<void> {},
};

export const notificationsRepo = {
  async list(): Promise<Notification[]> {
    return [...sessionNotifications];
  },
  async markAsRead(_id: string): Promise<void> {},
  async markAllAsRead(): Promise<void> {},
};

export const repository = {
  auth: authRepo,
  trainee: traineeRepo,
  captain: captainAccountRepo,
  captains: captainsRepo,
  plans: plansRepo,
  programs: programsRepo,
  subscriptions: subscriptionsRepo,
  payments: paymentsRepo,
  chats: chatsRepo,
  notifications: notificationsRepo,
  filters: filtersRepo,
  settings: settingsRepo,
  support: supportRepo,
};
