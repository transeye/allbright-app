import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';

import Messages from '../src/views/Messages';
import NewMessage from '../src/views/NewMessage';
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
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Messages" component={Messages} />
      <Stack.Screen name="NewMessage" component={NewMessage} />
      <Stack.Screen name="ChatPane" component={ChatPane} />
    </Stack.Navigator>
  );
}
