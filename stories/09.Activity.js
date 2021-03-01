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
  justify-content: center;
  padding: 0px 20px;
  background: rgba(250, 125, 0, 0.5);
`;
