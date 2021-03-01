import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import * as T from '../src/components/Typography';
import Header from '../src/components/Header';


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
function Example() {

  return (
    <S.Container>
      <T.H1>Example</T.H1>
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
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Story" screenOptions={{header: Header}}>
        <Stack.Screen name="Story" component={Example} />
      </Stack.Navigator>
    </NavigationContainer>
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
  justify-content: center;
  align-items: center;
  background: rgba(250, 125, 0, 0.5);
`;
