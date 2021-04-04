import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import Reset from '../src/views/Reset';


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
      <Stack.Screen name="Story" component={Reset} />
    </Stack.Navigator>
  );
}
