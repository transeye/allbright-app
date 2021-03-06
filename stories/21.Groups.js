import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';

import * as Utils from './_utils';
import Groups from '../src/views/Groups';
import * as AuthContext from '../src/components/AuthContext';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <AuthContext.Provider>
      <S.Container>
        <Groups />
      </S.Container>
    </AuthContext.Provider>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.ScrollView`
  flex: 1;
  background: rgba(250, 125, 0, 0.5);
  padding-top: 100px;
`;
