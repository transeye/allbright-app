import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import Membership from '../src/views/Membership';
import Subscribe from '../src/views/Subscribe';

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
      <Stack.Screen name="Story"     component={Membership} />
      <Stack.Screen name="Subscribe" component={Subscribe} />
    </Stack.Navigator>
  );
}
