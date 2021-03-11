import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import * as Utils from './_utils';
import * as AuthContext from '../src/components/AuthContext';
import Activity from '../src/views/Activity';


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
function Wrapper() {

  const activity = Utils.getActivityPost();
  const subProps = { route: { params: activity } };

  return (
    <S.Container>
      <Activity {...subProps} />
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <AuthContext.Provider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{headerShown: false}}>
          <Stack.Screen name="Story" component={Wrapper} />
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
  background: rgba(250, 125, 0, 0.5);
`;
