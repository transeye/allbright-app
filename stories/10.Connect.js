import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { TabNavigator } from '../src/views/_index';
import ConnectPending from '../src/views/Connect.Pending';
import Profile from '../src/views/Profile';
import ChatPane from '../src/views/ChatPane';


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
    <Stack.Navigator>
      <Stack.Screen name="Story" component={TabNavigator} />
      <Stack.Screen name="Connect.Pending" component={ConnectPending} options={{headerShown: false}} />
      <Stack.Screen name="ChatPane" component={ChatPane} options={{headerShown: false}} />
      <Stack.Screen name="Profile" component={Profile} options={{headerShown: false}} />
    </Stack.Navigator>
  );
}
