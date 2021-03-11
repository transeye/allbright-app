import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import * as AuthContext from '../src/components/AuthContext';
import Courses from '../src/views/Courses';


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
        <Stack.Navigator initialRouteName="Story">
          <Stack.Screen name="Story" component={Courses} />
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
  flex-direction: row;
  align-items: center;
  background: red;
`;
