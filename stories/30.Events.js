import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Events } from '../src/views/_index';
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
function Wrapper(props) {

  return (
    <S.Container>
      <Events {...props} />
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
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Events" component={Wrapper} />
      <Stack.Screen name="Event"  component={Event} />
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
  padding-top: 50px;
`;
