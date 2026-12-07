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
  ValidationError,
  RepositoryError,
} from './types';
import { apiFetch, PAYMENT_CONFIG, setAuthToken, USE_MOCK } from './client';
import { supabase } from './supabase';

const IS_DEV = typeof __DEV__ !== 'undefined' ? Boolean(__DEV__) : process.env.NODE_ENV !== 'production';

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
      } else if (data.user) {
        const role = (data.user.user_metadata?.role as UserRole) || 'trainee';
        sessionRole = role;
        return { role, verified: !!data.user.email_confirmed_at };
      }
    } catch (err) {
      if (!IS_DEV) throw err;
    }

    if (!IS_DEV) throw new ValidationError('فشل تسجيل الدخول. يرجى التأكد من البيانات.');

    sessionAuthState = { email: cleanedEmail, role: sessionRole, verified: true };
    return { role: sessionRole, verified: true };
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
      } else if (data.user) {
        return data;
      }
    } catch (err) {
      if (!IS_DEV) throw err;
    }

    if (!IS_DEV) throw new ValidationError('فشل إنشاء الحساب.');

    const role = profile?.role || sessionRole;
    sessionRole = role;
    sessionAuthState = { email: cleanedEmail, role, verified: false };
    return { email: cleanedEmail, verified: false, role };
  },

  async signOut(): Promise<void> {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      if (!IS_DEV) throw err;
    }
    await this.logout();
  },

  async getSession(): Promise<{ isAuthenticated: boolean; role: UserRole; verified: boolean; email?: string } | null> {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (!error && data.session) {
        const user = data.session.user;
        const role = (user.user_metadata?.role as UserRole) || 'trainee';
        return {
          isAuthenticated: true,
          role,
          verified: !!user.email_confirmed_at,
          email: user.email,
        };
      }
    } catch (err) {
      if (!IS_DEV) throw err;
    }

    if (!IS_DEV) return null;
    if (!sessionAuthState) return null;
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
    if (error && !IS_DEV) {
      throw new ValidationError(error.message);
    }
  },

  async loginWithPhone(request: PhoneAuthRequest): Promise<PhoneAuthResult> {
    const cleanedPhone = normalizeDigits(request.phone.trim());
    if (cleanedPhone.length !== 11) {
      throw new ValidationError('الرقم لازم 11 رقم', { phone: 'الرقم لازم 11 رقم' });
    }
    const role = request.role ?? 'trainee';
    sessionRole = role;
    return { requiresOtp: true, isExistingUser: false, role };
  },

  async verifyOtp(request: OtpAuthRequest): Promise<OtpVerifyResult> {
    const cleanedCode = normalizeDigits(request.code.trim());
    if (cleanedCode.length < 4) {
      throw new ValidationError('يرجى إدخال كود التحقق المكون من 4 أرقام.');
    }
    const resolvedRole = request.role ?? sessionRole;
    return { verified: true, role: resolvedRole, isNewUser: true };
  },

  async resendOtp(_phone: string): Promise<void> {},

  async completeCaptainBasic(data: CaptainSignupBasicData): Promise<void> {
    sessionCaptainProfile = {
      ...sessionCaptainProfile,
      name: data.name,
      experienceYears: data.experienceYears,
      sports: data.sports,
    };
  },

  async completeCaptainProfile(data: CaptainSignupProfileData): Promise<void> {
    sessionCaptainProfile = {
      ...sessionCaptainProfile,
      bio: data.bio,
      achievements: data.achievements,
    };
  },

  async submitCaptainVerification(_certUrl: string): Promise<void> {
    sessionCaptainProfile.verified = true;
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
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single();

        if (profile) {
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
      }
    } catch (err) {
      if (!IS_DEV) throw err;
    }
    return { ...sessionTraineeProfile };
  },

  async getHomeSummary(): Promise<TraineeHomeSummary> {
    const trainee = await this.getProfile();
    const featuredCaptains = await captainsRepo.getFeaturedCaptains();
    return {
      trainee,
      todayWorkout: null,
      remainingDays: 30,
      adherencePercent: 95,
      featuredCaptains,
    };
  },

  async updateProfile(data: UpdateTraineeData): Promise<Trainee> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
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

        if (error && !IS_DEV) throw new ValidationError(error.message);
        if (updated) {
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
    }
    sessionTraineeProfile = { ...sessionTraineeProfile, ...data };
    return { ...sessionTraineeProfile };
  },

  async completeSignup(signupData: SignupData): Promise<Trainee> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const ageNum = parseInt(signupData.age, 10) || undefined;
        await supabase
          .from('profiles')
          .update({
            name: signupData.name,
            age: ageNum,
            sport: signupData.sport,
            level: signupData.level,
            goal: signupData.goal,
          })
          .eq('id', authData.user.id);
      }
    } catch (err) {
      if (!IS_DEV) throw err;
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

export const captainsRepo = {
  async getCaptains(filter?: FilterState, search?: string): Promise<Captain[]> {
    try {
      let query = supabase.from('captains').select('*, profiles(*)');
      if (filter?.verifiedOnly) {
        query = query.eq('profiles.verified', true);
      }
      if (filter?.minRating) {
        query = query.gte('rating', filter.minRating);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((c: any) => ({
          id: c.id,
          name: c.profiles?.name || 'كابتن',
          title: c.title,
          rating: Number(c.rating || 0),
          reviewsCount: c.reviews_count || 0,
          price: '600 ج.م / شهر',
          verified: c.profiles?.verified || false,
          category: c.category,
          tags: c.tags || [],
          avatarUrl: c.profiles?.avatar_url,
          bio: c.bio,
          traineesCount: `${c.trainees_count || 0} متدرب`,
          experienceYears: c.experience_years,
        }));
      }
      if (error && !IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
    } catch (err) {
      if (!IS_DEV) throw err;
    }

    return sessionCaptains.filter((c) => {
      if (search && !c.name.includes(search) && !c.category.includes(search)) return false;
      if (filter?.verifiedOnly && !c.verified) return false;
      if (filter?.minRating && c.rating < filter.minRating) return false;
      return true;
    });
  },

  async list(params?: { query?: string; category?: string }): Promise<Captain[]> {
    return this.getCaptains(undefined, params?.query || params?.category);
  },

  async getById(id: string): Promise<Captain> {
    return this.getCaptainById(id);
  },

  async getCaptainById(id: string): Promise<Captain> {
    try {
      const { data: c, error } = await supabase
        .from('captains')
        .select('*, profiles(*)')
        .eq('id', id)
        .single();

      if (!error && c) {
        return {
          id: c.id,
          name: c.profiles?.name || 'كابتن',
          title: c.title,
          rating: Number(c.rating || 0),
          reviewsCount: c.reviews_count || 0,
          price: '600 ج.م / شهر',
          verified: c.profiles?.verified || false,
          category: c.category,
          tags: c.tags || [],
          avatarUrl: c.profiles?.avatar_url,
          bio: c.bio,
          traineesCount: `${c.trainees_count || 0} متدرب`,
          experienceYears: c.experience_years,
        };
      }
      if (error && !IS_DEV) throw new NotFoundError('Captain', id);
    } catch (err) {
      if (!IS_DEV) throw err;
    }

    const found = sessionCaptains.find((c) => c.id === id);
    if (!found) {
      if (!IS_DEV) throw new NotFoundError('Captain', id);
      return sessionCaptains[0] || {
        id,
        name: 'كابتن أحمد الشريف',
        title: 'مدرب كمال أجسام',
        rating: 4.9,
        reviewsCount: 24,
        price: '600 ج.م / شهر',
        verified: true,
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
    return sessionFavoriteCaptainIds.has(captainId);
  },

  async toggleFavorite(captainId: string): Promise<boolean> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const isFav = sessionFavoriteCaptainIds.has(captainId);
        if (isFav) {
          await supabase.from('favorites').delete().eq('trainee_id', authData.user.id).eq('captain_id', captainId);
          sessionFavoriteCaptainIds.delete(captainId);
          return false;
        } else {
          await supabase.from('favorites').insert({ trainee_id: authData.user.id, captain_id: captainId });
          sessionFavoriteCaptainIds.add(captainId);
          return true;
        }
      }
    } catch (err) {
      if (!IS_DEV) throw err;
    }
    if (sessionFavoriteCaptainIds.has(captainId)) {
      sessionFavoriteCaptainIds.delete(captainId);
      return false;
    }
    sessionFavoriteCaptainIds.add(captainId);
    return true;
  },

  async getFavorites(): Promise<Captain[]> {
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
        .eq('captain_id', captainId);

      if (!error && data && data.length > 0) {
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
      if (error && !IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
    } catch (err) {
      if (!IS_DEV) throw err;
    }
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
    } catch (err) {
      if (!IS_DEV) throw err;
    }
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
      const { data, error } = await supabase.from('subscriptions').select('*');
      if (!error && data) {
        return data.map((s: any) => ({
          id: s.id,
          traineeId: s.trainee_id,
          captainId: s.captain_id,
          planId: s.plan_id,
          planName: 'الباقة الفعالة',
          price: Number(s.price),
          period: s.period,
          startDate: s.start_date,
          endDate: s.end_date,
          status: s.status,
          receiptUrl: s.receipt_url,
        }));
      }
      if (error && !IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
    } catch (err) {
      if (!IS_DEV) throw err;
    }
    return sessionSubscriptions;
  },

  async create(data: { captainId?: string; planId: string; paymentMethod: 'vodafone' | 'instapay' }): Promise<Subscription> {
    return this.createSubscription({
      captainId: data.captainId || 'c1',
      planId: data.planId,
      paymentMethod: data.paymentMethod,
    });
  },

  async createSubscription(data: { captainId: string; planId: string; paymentMethod: 'vodafone' | 'instapay' }): Promise<Subscription> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const plan = await plansRepo.getPlanById(data.planId);
        const startDate = new Date().toISOString();
        const endDate = new Date(Date.now() + 30 * 86400000).toISOString();

        const { data: created, error } = await supabase
          .from('subscriptions')
          .insert({
            trainee_id: authData.user.id,
            captain_id: data.captainId,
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

        if (error && !IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        if (created) {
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
    }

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

  async submitReceipt(data: { subscriptionId?: string; planId?: string; receiptUrl: string; method?: 'vodafone' | 'instapay' }): Promise<Payment> {
    return this.submitPaymentReceipt({
      subscriptionId: data.subscriptionId || 'sub_1',
      receiptUrl: data.receiptUrl,
      method: data.method || 'vodafone',
    });
  },

  async getLatestPendingSummary(): Promise<PendingPaymentSummary> {
    return {
      captainName: 'كابتن أحمد الشريف',
      planName: 'الباقة الشهرية المباشرة',
      amountFormatted: '600 ج.م',
      statusLabel: 'جاري مراجعة الإيصال',
    };
  },

  async submitPaymentReceipt(data: { subscriptionId: string; receiptUrl: string; method: 'vodafone' | 'instapay' }): Promise<Payment> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const { data: created, error } = await supabase
          .from('payments')
          .insert({
            subscription_id: data.subscriptionId,
            trainee_id: authData.user.id,
            captain_id: 'c1',
            amount: 600,
            method: data.method,
            receipt_url: data.receiptUrl,
            status: 'pending',
          })
          .select()
          .single();

        if (error && !IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        if (created) {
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
    } catch (err) {
      if (!IS_DEV) throw err;
    }

    const newPayment: Payment = {
      id: `pay_${Date.now()}`,
      subscriptionId: data.subscriptionId,
      amount: 600,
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

      if (error && !IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
    } catch (err) {
      if (!IS_DEV) throw err;
    }
  },

  async rejectPayment(paymentId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('payments')
        .update({ status: 'rejected' })
        .eq('id', paymentId);

      if (error && !IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
    } catch (err) {
      if (!IS_DEV) throw err;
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
      if (!error && data) {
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

      if (!error && data) {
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
    }
    return sessionMessages[chatId] || [];
  },

  async sendMessage(chatId: string, text: string): Promise<Message> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const { data: msg, error } = await supabase
          .from('messages')
          .insert({
            conversation_id: chatId,
            sender_id: authData.user.id,
            text,
          })
          .select()
          .single();

        if (error && !IS_DEV) throw new RepositoryError(error.message, 'SUPABASE_ERROR');
        if (msg) {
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
    }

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
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        await supabase.from('issue_reports').insert({
          user_id: authData.user.id,
          category: input.category,
          subject: input.subject,
          description: input.description,
          images: input.images || [],
        });
      }
    } catch (err) {
      if (!IS_DEV) throw err;
    }
  },
};

export const captainAccountRepo = {
  async getProfile(): Promise<CaptainAccountProfile> {
    return { ...sessionCaptainProfile };
  },

  async getDashboardSummary(): Promise<CaptainDashboardSummary> {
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
