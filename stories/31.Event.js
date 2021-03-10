import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import * as AuthContext from '../src/components/AuthContext';
import Event from '../src/views/Event';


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

  const id = '1Vtrrj7Xf4XNtqzDV9DtgX';
  const subProps = { route: { params: { sys: { id } } } };

  return (
    <S.Container>
      <Event {...subProps} />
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
        <Stack.Navigator initialRouteName="Wrapper">
          <Stack.Screen name="Wrapper" component={Wrapper} options={{headerShown: false}} />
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
`;
