import React from 'react';
import styled from 'styled-components/native';
import SubMode from '../src/components/SubMode';
import * as T from '../src/components/Typography';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <SubMode flex={1} />
      <S.SideContainer>
        <T.H1>Hello, World!</T.H1>
      </S.SideContainer>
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
  position: relative;
`;

S.SideContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 100px 0px;
`;
