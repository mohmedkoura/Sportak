import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { TraineeNavigator } from './TraineeNavigator';
import { CaptainNavigator } from './CaptainNavigator';
import {
  // Auth 01-12
  SplashScreen,
  Onboarding1Screen,
  Onboarding2Screen,
  Onboarding3Screen,
  AccountTypeScreen,
  PhoneLoginScreen,
  TraineeSignupScreen,
  CaptainSignupBasicScreen,
  CaptainSignupProfileScreen,
  CaptainVerificationScreen,
  WelcomeScreen,

  // Trainee stack screens
  FiltersScreen,
  NoResultsScreen,
  CaptainProfileScreen,
  CaptainProfileResultsReviewsScreen,
  AllReviewsScreen,
  CaptainPlansScreen,
  SubscriptionReviewScreen,
  PaymentScreen,
  PaymentPendingScreen,
  SubscriptionDoneScreen,
  TodayWorkoutScreen,
  ExerciseDetailsScreen,
  MealPlanScreen,
  MyProgressScreen,
  LogMeasurementScreen,
  ChatThreadScreen,
  MySubscriptionsScreen,
  SubscriptionDetailsScreen,
  RateCaptainScreen,
  FavoritesScreen,

  // Captain stack screens
  TraineeProfileScreen,
  SubscriptionRequestsScreen,
  AddExerciseScreen,
  ProgramTemplatesScreen,
  CaptainMealPlanScreen,
  TraineeProgressScreen,
  CaptainMyPlansScreen,
  AddPlanScreen,
  EditProfileScreen,
  CertificatesResultsScreen,
  EarningsScreen,
  MyReviewsScreen,
  RateTraineeScreen,
  VerificationPendingScreen,

  // Settings & System screens
  EditInfoScreen,
  NotificationsScreen,
  SettingsScreen,
  HelpScreen,
  ReportIssueScreen,
  DeleteAccountScreen,
  OfflineScreen,
  ErrorScreen,
} from '../screens';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_left', // Matching RTL direction
      }}
    >
      {/* Auth Stack (01-12) */}
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding1" component={Onboarding1Screen} />
      <Stack.Screen name="Onboarding2" component={Onboarding2Screen} />
      <Stack.Screen name="Onboarding3" component={Onboarding3Screen} />
      <Stack.Screen name="AccountType" component={AccountTypeScreen} />
      <Stack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
      <Stack.Screen name="TraineeSignup" component={TraineeSignupScreen} />
      <Stack.Screen name="CaptainSignupBasic" component={CaptainSignupBasicScreen} />
      <Stack.Screen name="CaptainSignupProfile" component={CaptainSignupProfileScreen} />
      <Stack.Screen name="CaptainVerification" component={CaptainVerificationScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />

      {/* Tab Navigators */}
      <Stack.Screen name="TraineeTabs" component={TraineeNavigator} />
      <Stack.Screen name="CaptainTabs" component={CaptainNavigator} />

      {/* Trainee Stack Screens */}
      <Stack.Screen name="Filters" component={FiltersScreen} />
      <Stack.Screen name="NoResults" component={NoResultsScreen} />
      <Stack.Screen name="CaptainProfile" component={CaptainProfileScreen} />
      <Stack.Screen name="CaptainProfileResultsReviews" component={CaptainProfileResultsReviewsScreen} />
      <Stack.Screen name="AllReviews" component={AllReviewsScreen} />
      <Stack.Screen name="CaptainPlans" component={CaptainPlansScreen} />
      <Stack.Screen name="SubscriptionReview" component={SubscriptionReviewScreen} />
      <Stack.Screen name="Payment" component={PaymentScreen} />
      <Stack.Screen name="PaymentPending" component={PaymentPendingScreen} />
      <Stack.Screen name="SubscriptionDone" component={SubscriptionDoneScreen} />
      <Stack.Screen name="TodayWorkout" component={TodayWorkoutScreen} />
      <Stack.Screen name="ExerciseDetails" component={ExerciseDetailsScreen} />
      <Stack.Screen name="MealPlan" component={MealPlanScreen} />
      <Stack.Screen name="MyProgress" component={MyProgressScreen} />
      <Stack.Screen name="LogMeasurement" component={LogMeasurementScreen} />
      <Stack.Screen name="ChatThread" component={ChatThreadScreen} />
      <Stack.Screen name="MySubscriptions" component={MySubscriptionsScreen} />
      <Stack.Screen name="SubscriptionDetails" component={SubscriptionDetailsScreen} />
      <Stack.Screen name="RateCaptain" component={RateCaptainScreen} />
      <Stack.Screen name="Favorites" component={FavoritesScreen} />

      {/* Captain Stack Screens */}
      <Stack.Screen name="TraineeProfile" component={TraineeProfileScreen} />
      <Stack.Screen name="SubscriptionRequests" component={SubscriptionRequestsScreen} />
      <Stack.Screen name="AddExercise" component={AddExerciseScreen} />
      <Stack.Screen name="ProgramTemplates" component={ProgramTemplatesScreen} />
      <Stack.Screen name="CaptainMealPlan" component={CaptainMealPlanScreen} />
      <Stack.Screen name="TraineeProgress" component={TraineeProgressScreen} />
      <Stack.Screen name="CaptainMyPlans" component={CaptainMyPlansScreen} />
      <Stack.Screen name="AddPlan" component={AddPlanScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="CertificatesResults" component={CertificatesResultsScreen} />
      <Stack.Screen name="Earnings" component={EarningsScreen} />
      <Stack.Screen name="MyReviews" component={MyReviewsScreen} />
      <Stack.Screen name="RateTrainee" component={RateTraineeScreen} />
      <Stack.Screen name="VerificationPending" component={VerificationPendingScreen} />

      {/* Settings & System */}
      <Stack.Screen name="EditInfo" component={EditInfoScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Help" component={HelpScreen} />
      <Stack.Screen name="ReportIssue" component={ReportIssueScreen} />
      <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
      <Stack.Screen name="Offline" component={OfflineScreen} />
      <Stack.Screen name="Error" component={ErrorScreen} />
    </Stack.Navigator>
  );
};
