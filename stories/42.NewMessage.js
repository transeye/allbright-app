import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import NewMessage from '../src/views/NewMessage';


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
      <Stack.Screen name="CurrentStory" component={NewMessage} />
    </Stack.Navigator>
  );
}
