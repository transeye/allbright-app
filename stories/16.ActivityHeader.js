import React from 'react';
import styled from 'styled-components/native';
import ActivityHeader from '../src/components/ActivityHeader';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <ActivityHeader />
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
  background: rgba(250, 125, 0, 0.5);
`;
