/** Data Repository - Single source of truth for all trainee data */
/** Client starts with zero mock data, ready for backend API binding via src/data/client.ts */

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
} from './types';
import { apiFetch, PAYMENT_CONFIG, setAuthToken, USE_MOCK } from './client';
import { supabase } from './supabase';

// ============================================
// EMPTY CLIENT STATE (no prefilled sample data)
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
    answer: 'يمكنك التسجيل عن طريق اختيار نوع الحساب (متدرب أو كابتن)، ثم إدخال رقم الموبايل والتحقق منه عبر الكود المرسل، ثم إكمال بياناتك الشخصية.',
  },
  {
    question: 'كيف أبحث عن كابتن؟',
    answer: 'من شاشة "استكشف" يمكنك استخدام شريط البحث أو الفلاتر للعثور على الكابتن المناسب حسب التخصص، السعر، التقييم، أو المسافة.',
  },
  {
    question: 'كيف يعمل نظام الاشتراك؟',
    answer: 'بعد اختيار باقة الكابتن، تضغط على "عرض الباقات والاشتراك"، ثم تختار الباقة المناسبة وتكمل الدفع عبر التحويل البنكي أو فودافون كاش، ثم ترفع إيصال الدفع ليؤكده الكابتن.',
  },
  {
    question: 'كيف ألغي الاشتراك؟',
    answer: 'يمكنك إلغاء الاشتراك من شاشة "اشتراكاتي" بالضغط على الاشتراك واختيار "إللغاء الاشتراك". سيظل الاشتراك نشطاً حتى نهاية الفترة المدفوعة.',
  },
  {
    question: 'كيف أتواصل مع الدعم؟',
    answer: 'يمكنك إرسال بلاغ من شاشة "بلاغ" أو مراسلتنا عبر الإيميل: support@sportak.com أو عبر الشات داخل التطبيق.',
  },
  {
    question: 'كيف أحذف حسابي؟',
    answer: 'من شاشة "الإعدادات" اضغط على "حذف الحساب" واتبع الخطوات. هذا الإجراء لا يمكن التراجع عنه وسيحذف جميع بياناتك نهائياً.',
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
const sessionPlans: Plan[] = [];
let sessionProgram: Program | null = null;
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

// ============================================
// HELPERS
// ============================================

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
  async signIn(email: string, password: string): Promise<{ role: UserRole; verified: boolean }> {
    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      throw new ValidationError('البريد الإلكتروني غير صالح', { email: 'البريد الإلكتروني غير صالح' });
    }
    if (!password || password.length < 8) {
      throw new ValidationError('كلمة المرور يجب ألا تقل عن 8 أحرف', { password: 'كلمة المرور يجب ألا تقل عن 8 أحرف' });
    }

    if (!USE_MOCK) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanedEmail,
        password,
      });
      if (error) throw new ValidationError(error.message);
      const role = (data.user?.user_metadata?.role as UserRole) || sessionRole;
      return { role, verified: !!data.user?.email_confirmed_at };
    }

    sessionAuthState = {
      email: cleanedEmail,
      role: sessionRole,
      verified: true,
    };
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

    if (!USE_MOCK) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanedEmail,
        password,
        options: {
          data: profile || {},
        },
      });
      if (error) throw new ValidationError(error.message);
      return data;
    }

    const role = profile?.role || sessionRole;
    sessionRole = role;
    sessionAuthState = {
      email: cleanedEmail,
      role,
      verified: false,
    };
    return { email: cleanedEmail, verified: false, role };
  },

  async signOut(): Promise<void> {
    if (!USE_MOCK) {
      await supabase.auth.signOut();
    }
    await this.logout();
  },

  async getSession(): Promise<{ isAuthenticated: boolean; role: UserRole; verified: boolean; email?: string } | null> {
    if (!USE_MOCK) {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session) return null;
      const user = data.session.user;
      const role = (user.user_metadata?.role as UserRole) || 'trainee';
      return {
        isAuthenticated: true,
        role,
        verified: !!user.email_confirmed_at,
        email: user.email,
      };
    }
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
    if (!USE_MOCK) {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanedEmail);
      if (error) throw new ValidationError(error.message);
      return;
    }
  },
  async loginWithPhone(request: PhoneAuthRequest): Promise<PhoneAuthResult> {
    const cleanedPhone = normalizeDigits(request.phone.trim());
    if (cleanedPhone.length !== 11) {
      throw new ValidationError('الرقم لازم 11 رقم', { phone: 'الرقم لازم 11 رقم' });
    }

    if (!USE_MOCK) {
      return apiFetch<PhoneAuthResult>(
        '/auth/phone',
        {
          method: 'POST',
          body: JSON.stringify({ phone: cleanedPhone, role: request.role }),
        },
        false
      );
    }

    const role = request.role ?? 'trainee';
    sessionRole = role;
    sessionAuthState = {
      phone: cleanedPhone,
      role,
      verified: false,
    };
    if (role === 'captain') {
      sessionCaptainProfile = { ...sessionCaptainProfile, phone: cleanedPhone };
    } else {
      sessionTraineeProfile = { ...sessionTraineeProfile, phone: cleanedPhone };
    }

    return {
      requiresOtp: true,
      isExistingUser: false,
      role,
    };
  },

  async verifyOtp(request: OtpAuthRequest): Promise<OtpVerifyResult> {
    const cleanedCode = normalizeDigits(request.code.trim());
    const cleanedPhone = normalizeDigits(request.phone.trim());

    if (cleanedCode.length < 4) {
      throw new ValidationError('يرجى إدخال كود التحقق المكون من 4 أرقام.');
    }

    if (!USE_MOCK) {
      return apiFetch<OtpVerifyResult>(
        '/auth/verify-otp',
        {
          method: 'POST',
          body: JSON.stringify({
            phone: cleanedPhone,
            code: cleanedCode,
            role: request.role,
          }),
        },
        false
      );
    }

    const resolvedRole = request.role ?? sessionAuthState?.role ?? 'trainee';
    sessionRole = resolvedRole;
    sessionAuthState = {
      phone: cleanedPhone,
      role: resolvedRole,
      verified: true,
    };

    return {
      verified: true,
      role: resolvedRole,
      isNewUser: true,
    };
  },

  async resendOtp(phone: string): Promise<void> {
    const cleanedPhone = normalizeDigits(phone.trim());
    if (!USE_MOCK) {
      await apiFetch<void>(
        '/auth/resend-otp',
        { method: 'POST', body: JSON.stringify({ phone: cleanedPhone }) },
        false
      );
    }
  },

  getCurrentRole(): UserRole {
    return sessionRole;
  },

  async completeTraineeSignup(data: SignupData): Promise<Trainee> {
    if (!USE_MOCK) {
      return apiFetch<Trainee>('/auth/signup/trainee', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    }

    sessionRole = 'trainee';
    const parsedAge = Number(data.age);
    sessionTraineeProfile = {
      ...sessionTraineeProfile,
      id: sessionTraineeProfile.id || `trainee_${Date.now()}`,
      name: data.name.trim(),
      phone: sessionAuthState?.phone || sessionTraineeProfile.phone,
      age: Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : undefined,
      sport: data.sport,
      level: data.level,
      goal: data.goal,
      createdAt: sessionTraineeProfile.createdAt || new Date().toISOString(),
    };
    return { ...sessionTraineeProfile };
  },

  async completeCaptainBasic(data: CaptainSignupBasicData): Promise<CaptainAccountProfile> {
    if (!USE_MOCK) {
      return apiFetch<CaptainAccountProfile>('/auth/signup/captain/basic', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    }

    sessionRole = 'captain';
    sessionCaptainProfile = {
      ...sessionCaptainProfile,
      id: sessionCaptainProfile.id || `captain_${Date.now()}`,
      name: data.name.trim(),
      phone: sessionAuthState?.phone || sessionCaptainProfile.phone,
      experienceYears: data.experienceYears.trim(),
      sports: [...data.sports],
    };
    return { ...sessionCaptainProfile };
  },

  async completeCaptainProfile(data: CaptainSignupProfileData): Promise<CaptainAccountProfile> {
    if (!USE_MOCK) {
      return apiFetch<CaptainAccountProfile>('/auth/signup/captain/profile', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    }

    sessionRole = 'captain';
    sessionCaptainProfile = {
      ...sessionCaptainProfile,
      bio: data.bio.trim(),
      achievements: data.achievements.trim(),
    };
    return { ...sessionCaptainProfile };
  },

  async submitCaptainVerification(certUri: string): Promise<void> {
    if (!USE_MOCK) {
      await apiFetch<void>('/auth/captain/verify', {
        method: 'POST',
        body: JSON.stringify({ certUri }),
      });
    }
  },

  async logout(): Promise<void> {
    if (!USE_MOCK) {
      await apiFetch<void>('/auth/logout', { method: 'POST' });
    }
    sessionAuthState = null;
    sessionRole = 'trainee';
    sessionTraineeProfile = { ...EMPTY_TRAINEE };
    sessionCaptainProfile = { ...EMPTY_CAPTAIN_PROFILE };
    setAuthToken(null);
  },

  async deleteAccount(params: { confirmText: string; password: string }): Promise<void> {
    if (!USE_MOCK) {
      await apiFetch<void>('/auth/account', {
        method: 'DELETE',
        body: JSON.stringify(params),
      });
    }
    sessionAuthState = null;
    sessionRole = 'trainee';
    sessionTraineeProfile = { ...EMPTY_TRAINEE };
    sessionCaptainProfile = { ...EMPTY_CAPTAIN_PROFILE };
    sessionCaptainTrainees = [];
    sessionProgram = null;
    sessionSubscriptions = [];
    sessionPayments = [];
    sessionChats = [];
    sessionNotifications = [];
    sessionFavoriteCaptainIds.clear();
    setAuthToken(null);
  },
};

export const traineeRepo = {
  async getProfile(): Promise<Trainee> {
    if (!USE_MOCK) {
      return apiFetch<Trainee>('/trainee/profile');
    }
    return { ...sessionTraineeProfile };
  },

  async updateProfile(data: UpdateTraineeData): Promise<Trainee> {
    if (!USE_MOCK) {
      return apiFetch<Trainee>('/trainee/profile', {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    }

    sessionTraineeProfile = {
      ...sessionTraineeProfile,
      name: data.name !== undefined ? data.name.trim() : sessionTraineeProfile.name,
      phone: data.phone !== undefined ? data.phone.trim() : sessionTraineeProfile.phone,
      email: data.email !== undefined ? data.email.trim() : sessionTraineeProfile.email,
    };
    return { ...sessionTraineeProfile };
  },

  async getHomeSummary(): Promise<TraineeHomeSummary> {
    if (!USE_MOCK) {
      return apiFetch<TraineeHomeSummary>('/trainee/home');
    }

    return {
      trainee: { ...sessionTraineeProfile },
      todayWorkout: null,
      remainingDays: 0,
      adherencePercent: 0,
      featuredCaptains: [...sessionCaptains],
    };
  },
};

export const captainsRepo = {
  async list(
    params?: Partial<FilterState> & { query?: string; category?: string }
  ): Promise<Captain[]> {
    if (!USE_MOCK) {
      const qs = new URLSearchParams();
      if (params?.query) qs.set('query', params.query);
      if (params?.category) qs.set('category', params.category);
      const suffix = qs.toString() ? `?${qs.toString()}` : '';
      return apiFetch<Captain[]>(`/captains${suffix}`);
    }

    return sessionCaptains.filter((cap) => {
      if (params?.category && params.category !== 'الكل' && cap.category !== params.category) {
        return false;
      }
      if (params?.selectedCategories && params.selectedCategories.length > 0) {
        const hasCat = params.selectedCategories.some(
          (cat) => cap.category === cat || cap.tags.includes(cat)
        );
        if (!hasCat) return false;
      }
      if (params?.query) {
        const q = params.query.trim();
        if (q && !cap.name.includes(q) && !cap.title.includes(q)) {
          return false;
        }
      }
      if (params?.verifiedOnly && !cap.verified) {
        return false;
      }
      if (params?.minRating && cap.rating < params.minRating) {
        return false;
      }
      if (params?.priceRange) {
        const numericPrice = parseCaptainPrice(cap.price);
        if (numericPrice < params.priceRange.min) return false;
        if (params.priceRange.max !== null && numericPrice > params.priceRange.max) return false;
      }
      return true;
    });
  },

  async getById(captainId: string): Promise<Captain | null> {
    if (!USE_MOCK) {
      return apiFetch<Captain | null>(`/captains/${captainId}`);
    }
    return sessionCaptains.find((c) => c.id === captainId) ?? null;
  },

  async getPlans(captainId: string): Promise<Plan[]> {
    if (!USE_MOCK) {
      return apiFetch<Plan[]>(`/captains/${captainId}/plans`);
    }
    return sessionPlans.filter((p) => p.captainId === captainId);
  },

  async getPlanById(planId: string): Promise<(Plan & { captainName: string }) | null> {
    if (!USE_MOCK) {
      return apiFetch<(Plan & { captainName: string }) | null>(`/plans/${planId}`);
    }
    const plan = sessionPlans.find((p) => p.id === planId);
    if (!plan) return null;
    const captain = sessionCaptains.find((c) => c.id === plan.captainId);
    return {
      ...plan,
      captainName: captain?.name ?? '',
    };
  },

  async isFavorite(captainId: string): Promise<boolean> {
    if (!USE_MOCK) {
      const res = await apiFetch<{ isFavorite: boolean }>(`/captains/${captainId}/favorite`);
      return res.isFavorite;
    }
    return sessionFavoriteCaptainIds.has(captainId);
  },

  async toggleFavorite(captainId: string): Promise<boolean> {
    if (!USE_MOCK) {
      const res = await apiFetch<{ isFavorite: boolean }>(`/captains/${captainId}/favorite`, {
        method: 'POST',
      });
      return res.isFavorite;
    }

    if (sessionFavoriteCaptainIds.has(captainId)) {
      sessionFavoriteCaptainIds.delete(captainId);
      return false;
    }
    sessionFavoriteCaptainIds.add(captainId);
    return true;
  },
};

export const programsRepo = {
  async getMyProgram(): Promise<Program | null> {
    if (!USE_MOCK) {
      return apiFetch<Program | null>('/programs/me');
    }
    return sessionProgram;
  },

  async getExerciseById(exerciseId: string): Promise<Exercise | null> {
    if (!USE_MOCK) {
      return apiFetch<Exercise | null>(`/exercises/${exerciseId}`);
    }
    if (!sessionProgram) return null;
    return (
      sessionProgram.days.flatMap((d) => d.exercises).find((ex) => ex.id === exerciseId) ?? null
    );
  },

  async toggleExerciseCompleted(exerciseId: string): Promise<Exercise> {
    if (!USE_MOCK) {
      return apiFetch<Exercise>(`/exercises/${exerciseId}/toggle`, { method: 'POST' });
    }

    if (sessionProgram) {
      for (const day of sessionProgram.days) {
        const target = day.exercises.find((e) => e.id === exerciseId);
        if (target) {
          target.completed = !target.completed;
          return target;
        }
      }
    }
    throw new NotFoundError('Exercise', exerciseId);
  },
};

export const subscriptionsRepo = {
  async list(): Promise<Subscription[]> {
    if (!USE_MOCK) {
      return apiFetch<Subscription[]>('/subscriptions');
    }
    return [...sessionSubscriptions];
  },

  async create(input: {
    planId: string;
    paymentMethod: 'vodafone' | 'instapay';
  }): Promise<Subscription> {
    if (!USE_MOCK) {
      return apiFetch<Subscription>('/subscriptions', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    }

    const plan = sessionPlans.find((p) => p.id === input.planId);
    const now = new Date().toISOString();
    const newSub: Subscription = {
      id: `sub_${Date.now()}`,
      traineeId: sessionTraineeProfile.id,
      captainId: plan?.captainId ?? '',
      planId: input.planId,
      planName: plan?.name ?? '',
      price: plan?.price ?? 0,
      period: plan?.period ?? '',
      startDate: now,
      endDate: now,
      status: 'pending',
      paymentMethod: input.paymentMethod,
    };
    sessionSubscriptions = [newSub, ...sessionSubscriptions];
    return newSub;
  },
};

export const paymentsRepo = {
  getConfig(): PaymentConfig {
    return { ...PAYMENT_CONFIG };
  },

  async submitReceipt(input: {
    subscriptionId?: string;
    planId: string;
    method: 'vodafone' | 'instapay';
    receiptUrl: string;
  }): Promise<Payment> {
    if (!USE_MOCK) {
      return apiFetch<Payment>('/payments', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    }

    const plan = sessionPlans.find((p) => p.id === input.planId);
    const payment: Payment = {
      id: `pay_${Date.now()}`,
      subscriptionId: input.subscriptionId ?? `sub_${Date.now()}`,
      amount: plan?.price ?? 0,
      method: input.method,
      accountNumber: PAYMENT_CONFIG.vodafoneCashNumber,
      instapayAccount: PAYMENT_CONFIG.instapayAccount,
      receiptUrl: input.receiptUrl,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    sessionPayments = [payment, ...sessionPayments];
    return payment;
  },

  async getLatestPendingSummary(): Promise<PendingPaymentSummary | null> {
    if (!USE_MOCK) {
      return apiFetch<PendingPaymentSummary | null>('/payments/pending/latest');
    }

    const latest = sessionPayments[0];
    if (!latest) return null;
    return {
      captainName: '—',
      planName: '—',
      amountFormatted: latest.amount > 0 ? `${latest.amount.toLocaleString('en-US')} ج.م` : '—',
      statusLabel: 'قيد المراجعة ⏳',
    };
  },
};

export const chatsRepo = {
  async listChats(): Promise<Chat[]> {
    if (!USE_MOCK) {
      return apiFetch<Chat[]>('/chats');
    }
    return [...sessionChats];
  },

  async getMessages(chatId: string): Promise<Message[]> {
    if (!USE_MOCK) {
      return apiFetch<Message[]>(`/chats/${chatId}/messages`);
    }
    return [...(sessionMessages[chatId] ?? [])];
  },

  async sendMessage(chatId: string, text: string): Promise<Message> {
    const trimmed = text.trim();
    if (!trimmed) {
      throw new ValidationError('الرسالة فارغة');
    }

    if (!USE_MOCK) {
      return apiFetch<Message>(`/chats/${chatId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: trimmed }),
      });
    }

    const newMsg: Message = {
      id: Date.now().toString(),
      chatId,
      senderId: sessionTraineeProfile.id,
      senderName: sessionTraineeProfile.name,
      text: trimmed,
      sender: 'me',
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    };

    sessionMessages[chatId] = [...(sessionMessages[chatId] ?? []), newMsg];
    sessionChats = sessionChats.map((c) =>
      c.id === chatId ? { ...c, lastMessage: trimmed, lastMessageTime: newMsg.time } : c
    );
    return newMsg;
  },
};

export const notificationsRepo = {
  async list(): Promise<Notification[]> {
    if (!USE_MOCK) {
      return apiFetch<Notification[]>('/notifications');
    }
    return [...sessionNotifications];
  },

  async markAsRead(id: string): Promise<void> {
    if (!USE_MOCK) {
      await apiFetch<void>(`/notifications/${id}/read`, { method: 'POST' });
      return;
    }
    sessionNotifications = sessionNotifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
  },

  async markAllAsRead(): Promise<void> {
    if (!USE_MOCK) {
      await apiFetch<void>('/notifications/read-all', { method: 'POST' });
      return;
    }
    sessionNotifications = sessionNotifications.map((n) => ({ ...n, read: true }));
  },
};

export const filtersRepo = {
  async getOptions(): Promise<FilterOptions> {
    if (!USE_MOCK) {
      return apiFetch<FilterOptions>('/filters/options');
    }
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
      if (filters.priceRange) {
        const numericPrice = parseCaptainPrice(cap.price);
        if (numericPrice < filters.priceRange.min) return false;
        if (filters.priceRange.max !== null && numericPrice > filters.priceRange.max) return false;
      }
      return true;
    }).length;
  },
};

export const settingsRepo = {
  async get(): Promise<UserSettings> {
    if (!USE_MOCK) {
      return apiFetch<UserSettings>('/settings');
    }
    return { ...sessionSettings };
  },

  async update(partial: Partial<UserSettings>): Promise<UserSettings> {
    if (!USE_MOCK) {
      return apiFetch<UserSettings>('/settings', {
        method: 'PATCH',
        body: JSON.stringify(partial),
      });
    }
    sessionSettings = { ...sessionSettings, ...partial };
    return { ...sessionSettings };
  },
};

export const supportRepo = {
  async getFaqItems(query?: string): Promise<FAQItem[]> {
    if (!USE_MOCK) {
      const qs = query ? `?q=${encodeURIComponent(query)}` : '';
      return apiFetch<FAQItem[]>(`/support/faq${qs}`);
    }
    const q = query?.trim();
    if (!q) return [...FAQ_ITEMS];
    return FAQ_ITEMS.filter((item) => item.question.includes(q) || item.answer.includes(q));
  },

  async getReportCategories(): Promise<string[]> {
    if (!USE_MOCK) {
      return apiFetch<string[]>('/support/report-categories');
    }
    return [...REPORT_CATEGORIES];
  },

  async submitIssueReport(input: IssueReportInput): Promise<void> {
    if (!USE_MOCK) {
      await apiFetch<void>('/support/reports', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    }
  },
};

export const captainAccountRepo = {
  async getProfile(): Promise<CaptainAccountProfile> {
    if (!USE_MOCK) {
      return apiFetch<CaptainAccountProfile>('/captain/profile');
    }
    return { ...sessionCaptainProfile };
  },

  async getDashboardSummary(): Promise<CaptainDashboardSummary> {
    if (!USE_MOCK) {
      return apiFetch<CaptainDashboardSummary>('/captain/dashboard');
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

  async listTrainees(params?: {
    query?: string;
    statusLabel?: string;
    sortBy?: 'name' | 'progress' | 'joinDate';
  }): Promise<CaptainTraineeItem[]> {
    if (!USE_MOCK) {
      const qs = new URLSearchParams();
      if (params?.query) qs.set('query', params.query);
      if (params?.statusLabel) qs.set('status', params.statusLabel);
      if (params?.sortBy) qs.set('sortBy', params.sortBy);
      const suffix = qs.toString() ? `?${qs.toString()}` : '';
      return apiFetch<CaptainTraineeItem[]>(`/captain/trainees${suffix}`);
    }

    const statusMap: Record<string, string> = {
      active: 'نشط',
      paused: 'متوقف',
      completed: 'مكتمل',
    };

    return sessionCaptainTrainees
      .filter((t) => {
        if (params?.statusLabel && params.statusLabel !== 'الكل') {
          if (statusMap[t.status] !== params.statusLabel) return false;
        }
        if (params?.query) {
          const q = params.query.trim().toLowerCase();
          if (q && !t.name.toLowerCase().includes(q) && !t.goal.toLowerCase().includes(q)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (params?.sortBy === 'name') return a.name.localeCompare(b.name);
        if (params?.sortBy === 'progress') return b.progress - a.progress;
        return b.joinDate.localeCompare(a.joinDate);
      });
  },
};

export const repository = {
  auth: authRepo,
  trainee: traineeRepo,
  captain: captainAccountRepo,
  captains: captainsRepo,
  programs: programsRepo,
  subscriptions: subscriptionsRepo,
  payments: paymentsRepo,
  chats: chatsRepo,
  notifications: notificationsRepo,
  filters: filtersRepo,
  settings: settingsRepo,
  support: supportRepo,
};
