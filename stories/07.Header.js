import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import * as U from '../src/components/Utils';
import * as T from '../src/components/Typography';
import Header, { BasicHeader } from '../src/components/Header';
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
function Example() {

  return (
    <S.Container>
      <Header />
      <U.Space height={50} />
      <BasicHeader name={'Hello'} />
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
        <Stack.Navigator initialRouteName="Story" screenOptions={{header: Header}}>
          <Stack.Screen name="Story" component={Example} />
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
  justify-content: center;
  align-items: center;
  background: rgba(250, 125, 0, 0.5);
`;
