import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TraineeTabParamList } from './types';
import { BottomNav } from '../components/BottomNav';
import {
  TraineeHomeScreen,
  ExploreScreen,
  MyProgramScreen,
  ChatListScreen,
  AccountScreen,
} from '../screens';

const Tab = createBottomTabNavigator<TraineeTabParamList>();

export const TraineeNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomNav {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="TraineeHome"
        component={TraineeHomeScreen}
        options={{ tabBarLabel: 'الرئيسية' }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{ tabBarLabel: 'استكشف' }}
      />
      <Tab.Screen
        name="MyProgram"
        component={MyProgramScreen}
        options={{ tabBarLabel: 'برنامجي' }}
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
