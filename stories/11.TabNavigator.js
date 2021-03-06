import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';

import { TabNavigator } from '../src/views/_index';
import * as AuthContext from '../src/components/AuthContext';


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
          <TabNavigator />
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
