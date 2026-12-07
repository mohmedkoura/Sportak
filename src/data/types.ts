/** Core domain types for the Trainee (client) side */

export type UserRole = 'trainee' | 'captain';

export interface Trainee {
  id: string;
  name: string;
  phone: string;
  email: string;
  verified: boolean;
  avatarUrl?: string;
  sport?: string;
  level?: string;
  goal?: string;
  age?: number;
  createdAt: string;
}

export interface UpdateTraineeData {
  name?: string;
  phone?: string;
  email?: string;
  password?: string;
}

export interface CaptainResult {
  id: string;
  title: string;
  duration: string;
}

export interface CaptainReview {
  id: string;
  name: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Captain {
  id: string;
  name: string;
  title: string;
  rating: number;
  reviewsCount: number;
  price: string;
  verified: boolean;
  category: string;
  tags: string[];
  avatarUrl?: string;
  bio?: string;
  traineesCount?: string;
  experienceYears?: string;
  certs?: string[];
  results?: CaptainResult[];
  reviews?: CaptainReview[];
}

export interface TodayWorkoutSummary {
  title: string;
  badge: string;
  subtitle: string;
  captainName: string;
  exerciseCount: number;
  durationMinutes: number;
}

export interface TraineeHomeSummary {
  trainee: Trainee;
  todayWorkout: TodayWorkoutSummary | null;
  remainingDays: number;
  adherencePercent: number;
  featuredCaptains: Captain[];
}

export interface Program {
  id: string;
  captainId: string;
  traineeId: string;
  name: string;
  description: string;
  days: ProgramDay[];
  createdAt: string;
  updatedAt: string;
}

export interface ProgramDay {
  key: string;
  name: string;
  label: string;
  workoutTitle?: string;
  exercises: Exercise[];
}

export interface ExerciseVariation {
  name: string;
  focus: string;
}

export interface Exercise {
  id: string;
  name: string;
  sets: string | number;
  reps?: number;
  restSeconds?: number;
  completed: boolean;
  muscleGroup?: string;
  secondaryMuscles?: string[];
  equipment?: string;
  difficulty?: string;
  description?: string;
  tips?: string[];
  variations?: ExerciseVariation[];
  videoUrl?: string;
  rating?: number;
  ratingCount?: number;
}

export interface Subscription {
  id: string;
  traineeId: string;
  captainId: string;
  planId: string;
  planName: string;
  price: number;
  period: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'pending' | 'expired' | 'cancelled';
  paymentMethod?: 'vodafone' | 'instapay';
  receiptUrl?: string;
}

export interface Payment {
  id: string;
  subscriptionId: string;
  amount: number;
  method: 'vodafone' | 'instapay';
  accountNumber: string;
  instapayAccount: string;
  receiptUrl?: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAt: string;
  verifiedAt?: string;
}

export interface PaymentConfig {
  vodafoneCashNumber: string;
  instapayAccount: string;
}

export interface PendingPaymentSummary {
  captainName: string;
  planName: string;
  amountFormatted: string;
  statusLabel: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  time: string;
  sender: 'me' | 'other';
}

export interface Chat {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  participantVerified: boolean;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  updatedAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  type: 'info' | 'warning' | 'success' | 'message';
  read: boolean;
}

export interface Plan {
  id: string;
  captainId: string;
  name: string;
  description: string;
  price: number;
  priceLabel?: string;
  period: string;
  popular?: boolean;
  discount?: string;
  features: string[];
}

export interface PriceRangeOption {
  label: string;
  min: number;
  max: number | null;
}

export interface RatingOption {
  label: string;
  value: number;
}

export interface FilterState {
  selectedCategories: string[];
  priceRange: { min: number; max: number | null } | null;
  minRating: number;
  verifiedOnly: boolean;
  distance: number;
}

export interface FilterOptions {
  categories: string[];
  priceRanges: PriceRangeOption[];
  ratingOptions: RatingOption[];
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface IssueReportInput {
  category: string;
  subject: string;
  description: string;
  images?: string[];
}

export interface UserSettings {
  pushNotifications: boolean;
  emailNotifications: boolean;
  darkMode: boolean;
  language: string;
}

/** Auth related types */
export interface AuthState {
  user: Trainee | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface PhoneAuthRequest {
  phone: string;
  role?: UserRole;
}

export interface PhoneAuthResult {
  requiresOtp: boolean;
  isExistingUser: boolean;
  role: UserRole;
}

export interface OtpAuthRequest {
  phone: string;
  code: string;
  role?: UserRole;
}

export interface OtpVerifyResult {
  verified: boolean;
  role: UserRole;
  isNewUser: boolean;
}

export interface SignupData {
  name: string;
  age: string;
  sport: string;
  level: string;
  goal: string;
}

export interface CaptainSignupBasicData {
  name: string;
  experienceYears: string;
  sports: string[];
}

export interface CaptainSignupProfileData {
  bio: string;
  achievements: string;
  avatarUrl?: string;
}

export interface CaptainAccountProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  experienceYears: string;
  sports: string[];
  bio: string;
  achievements: string;
  verified: boolean;
}

export interface CaptainDashboardSummary {
  name: string;
  verified: boolean;
  activeTrainees: number;
  newRequests: number;
  monthlyEarnings: string;
  rating: string;
}

export type CaptainTraineeStatus = 'active' | 'paused' | 'completed';

export interface CaptainTraineeItem {
  id: string;
  name: string;
  age: number;
  goal: string;
  level: string;
  joinDate: string;
  status: CaptainTraineeStatus;
  progress: number;
}

/** Repository error types */
export class RepositoryError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'RepositoryError';
  }
}

export class NotFoundError extends RepositoryError {
  constructor(resource: string, id: string) {
    super(`${resource} with id ${id} not found`, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends RepositoryError {
  constructor(message = 'Unauthorized') {
    super(message, 'UNAUTHORIZED', 401);
    this.name = 'UnauthorizedError';
  }
}

export class ValidationError extends RepositoryError {
  constructor(message: string, public readonly fields?: Record<string, string>) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends RepositoryError {
  constructor(message = 'Network error') {
    super(message, 'NETWORK_ERROR', 0);
    this.name = 'NetworkError';
  }
}
