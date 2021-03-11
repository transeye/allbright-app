import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import Feed from '../src/views/Feed';
import Activity from '../src/views/Activity';
import Profile from '../src/views/Profile';
import * as AuthContext from '../src/components/AuthContext';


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
    <AuthContext.Provider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Feed">
          <Stack.Screen name="Feed" component={Feed} />
          <Stack.Screen name="Activity" component={Activity} options={{headerShown: false}} />
          <Stack.Screen name="Profile" component={Profile} options={{headerShown: false}} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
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
