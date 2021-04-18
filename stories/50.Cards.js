import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as Cards from '../src/components/Cards';
import * as U from '../src/components/Utils';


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

  return (
    <S.ScrollView>
      <Cards.List />
      <U.Space height={20} />
      <Cards.Sister />
      <U.Space height={20} />
      <Cards.Blur />
      <U.Space height={20} />
      <Cards.Pending />
    </S.ScrollView>
  );
}


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Wrapper" component={Wrapper} />
    </Stack.Navigator>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 100,
    alignItems: 'center',
  }]
}))`
  flex: 1;
  background: rgba(250, 125, 0, 0.5);
`;
