import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import * as AuthContext from '../src/components/AuthContext';
import Notifications from '../src/views/Notifications';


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
    <S.Container>
      <AuthContext.Provider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Story">
            <Stack.Screen name="Story" component={Notifications} options={{headerShown: false}} />
          </Stack.Navigator>
        </NavigationContainer>
      </AuthContext.Provider>
    </S.Container>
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
  padding-top: 50px;
`;
