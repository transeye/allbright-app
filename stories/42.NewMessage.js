import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import NewMessage from '../src/views/NewMessage';
import ChatPane from '../src/views/ChatPane';
import Profile from '../src/views/Profile';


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
      <Stack.Screen name="ChatPane" component={ChatPane} />
      <Stack.Screen name="Profile" component={Profile} />
    </Stack.Navigator>
  );
}
