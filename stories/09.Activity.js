import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import * as Utils from './_utils';
import Activity from '../src/components/Activity';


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

  const subProps = {
    isShort: true,
    ...Utils.getActivityPost(),
  };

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
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Story">
        <Stack.Screen name="Story" component={Wrapper} />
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
  flex-direction: row;
  align-items: center;
  padding: 0px 20px;
  background: rgb(250, 125, 0);
`;
