import React from 'react';
import styled from 'styled-components/native';
import Activity from '../src/components/Activity';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <Activity />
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
