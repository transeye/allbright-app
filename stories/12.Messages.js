import React from 'react';
import styled from 'styled-components/native';
import Messages from '../src/views/Messages';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <Messages />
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
  padding-top: 100px;
  /* background: rgba(250, 125, 0, 0.5); */
`;
