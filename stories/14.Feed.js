import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import Feed from '../src/views/Feed';
import Activity from '../src/views/Activity';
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
    <Stack.Navigator initialRouteName="Feed">
      <Stack.Screen name="Feed"     component={Feed} />
      <Stack.Screen name="Activity" component={Activity} options={{headerShown: false}} />
      <Stack.Screen name="Profile"  component={Profile}  options={{headerShown: false}} />
    </Stack.Navigator>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  background: rgb(249, 244, 241);
  padding-top: 150px;
`;
