import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, useHeaderHeight } from '@react-navigation/stack';


import ResetPassword from '../src/views/ResetPassword';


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
        <Stack.Screen name="Story" component={ResetPassword} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
