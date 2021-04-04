import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import Notifications from '../src/views/Notifications';
import Activity from '../src/views/Activity';


/**
 *
 *
 *
 */
const Stack = createStackNavigator();


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Story" component={Notifications} />
      <Stack.Screen name="Activity" component={Activity} />
    </Stack.Navigator>
  );
}
