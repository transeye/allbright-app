import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import Subscribe from '../src/views/Subscribe';
import Payment from '../src/views/Payment';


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
      <Stack.Screen name="Subscribe" component={Subscribe} />
      <Stack.Screen name="Payment" component={Payment} />
    </Stack.Navigator>
  );
}
