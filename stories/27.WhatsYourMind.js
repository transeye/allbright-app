import React from 'react';
import styled from 'styled-components/native';

import * as AuthContext from '../src/components/AuthContext';
import WhatsYourMind from '../src/components/WhatsYourMind';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <AuthContext.Provider>
      <S.Container>
        <WhatsYourMind />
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

S.Container = styled.View`
  flex: 1;
  flex-direction: row;
  align-items: center;
  background: rgb(250, 125, 0);
`;
