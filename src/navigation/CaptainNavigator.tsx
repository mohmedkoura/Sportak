import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CaptainTabParamList } from './types';
import { BottomNav } from '../components/BottomNav';
import {
  CaptainDashboardScreen,
  CaptainTraineesScreen,
  BuildProgramScreen,
  ChatListScreen,
  AccountScreen,
} from '../screens';

const Tab = createBottomTabNavigator<CaptainTabParamList>();

export const CaptainNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomNav {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="CaptainDashboard"
        component={CaptainDashboardScreen}
        options={{ tabBarLabel: 'الرئيسية' }}
      />
      <Tab.Screen
        name="CaptainTrainees"
        component={CaptainTraineesScreen}
        options={{ tabBarLabel: 'متدربيني' }}
      />
      <Tab.Screen
        name="BuildProgram"
        component={BuildProgramScreen}
        options={{ tabBarLabel: 'عمل برنامج' }}
      />
      <Tab.Screen
        name="ChatList"
        component={ChatListScreen}
        options={{ tabBarLabel: 'المحادثات' }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{ tabBarLabel: 'حسابي' }}
      />
    </Tab.Navigator>
  );
};
