import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import Events from '../src/views/Events';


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
      <Stack.Screen name="Story" component={Events} />
    </Stack.Navigator>
  );
}
