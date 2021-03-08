import React from 'react';
import styled from 'styled-components/native';

import * as AuthContext from '../src/components/AuthContext';
import CreatePost from '../src/components/CreatePost';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <AuthContext.Provider>
      <S.Container>
        <CreatePost />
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
`;
