import React from 'react';
import styled from 'styled-components/native';
import * as T from '../components/Typography';

/**
 *
 *
 *
 */
export default function Notifications(props) {

  return (
    <S.Container>
      <T.H1>Notifications</T.H1>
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
  display: flex;
  justify-content: center;
  align-items: center;
`;
