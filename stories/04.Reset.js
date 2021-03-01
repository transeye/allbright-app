import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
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
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Story">
        <Stack.Screen name="Story" component={Reset} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
