import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as U from '../src/components/Utils';
import * as T from '../src/components/Typography';
import Header, { BasicHeader } from '../src/components/Header';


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
    <Stack.Navigator screenOptions={{header: Header}}>
      <Stack.Screen name="Story" component={Example} />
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
  justify-content: center;
  align-items: center;
  background: rgba(250, 125, 0, 0.5);
`;
