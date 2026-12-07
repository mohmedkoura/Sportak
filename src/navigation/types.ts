export type AuthStackParamList = {
  Splash: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  AccountType: undefined;
  PhoneLogin: { role?: 'trainee' | 'captain' } | undefined;
  OtpCode: { phone?: string; role?: 'trainee' | 'captain' } | undefined;
  TraineeSignup: undefined;
  CaptainSignupBasic: undefined;
  CaptainSignupProfile: undefined;
  CaptainVerification: undefined;
  Welcome: { role: 'trainee' | 'captain' };
};

export type TraineeTabParamList = {
  TraineeHome: undefined;
  Explore: undefined;
  MyProgram: undefined;
  ChatList: undefined;
  Account: undefined;
};

export type CaptainTabParamList = {
  CaptainDashboard: undefined;
  CaptainTrainees: undefined;
  BuildProgram: undefined;
  ChatList: undefined;
  Account: undefined;
};

export type RootStackParamList = AuthStackParamList & {
  TraineeTabs: undefined;
  CaptainTabs: undefined;

  // Shared & Detailed Stack Screens
  Filters: undefined;
  NoResults: undefined;
  CaptainProfile: { captainId: string };
  CaptainProfileResultsReviews: { captainId: string };
  AllReviews: { captainId: string };
  CaptainPlans: { captainId: string };
  SubscriptionReview: { planId: string };
  Payment: { planId: string; captainId?: string; paymentMethod?: 'vodafone' | 'instapay' };
  PaymentPending: undefined;
  SubscriptionDone: undefined;
  TodayWorkout: undefined;
  ExerciseDetails: { exerciseId: string };
  MealPlan: undefined;
  MyProgress: undefined;
  LogMeasurement: undefined;
  ChatThread: { chatId: string; recipientName: string };
  MySubscriptions: undefined;
  SubscriptionDetails: { subscriptionId: string };
  RateCaptain: { captainId: string };
  Favorites: undefined;

  // Captain Stack Screens
  TraineeProfile: { traineeId: string };
  SubscriptionRequests: undefined;
  AddExercise: undefined;
  ProgramTemplates: undefined;
  CaptainMealPlan: undefined;
  TraineeProgress: { traineeId: string };
  CaptainMyPlans: undefined;
  AddPlan: undefined;
  EditProfile: undefined;
  CertificatesResults: undefined;
  Earnings: undefined;
  MyReviews: undefined;
  RateTrainee: { traineeId: string };
  VerificationPending: undefined;

  // Settings & System
  EditInfo: undefined;
  Notifications: undefined;
  Settings: undefined;
  Help: undefined;
  ReportIssue: undefined;
  DeleteAccount: undefined;
  Offline: undefined;
  Error: undefined;
};
