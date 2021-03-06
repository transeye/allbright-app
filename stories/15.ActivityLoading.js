import React from 'react';
import styled from 'styled-components/native';
import ActivityLoading from '../src/components/ActivityLoading';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <ActivityLoading />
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
  padding-top: 200px;
`;
