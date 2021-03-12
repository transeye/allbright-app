import React from 'react';
import styled from 'styled-components/native';
import * as T from '../components/Typography';


/**
 *
 *
 *
 */
export function All(props) {

  return (
    <S.Container>
      <T.H1>All</T.H1>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function Believe(props) {

  return (
    <S.Container>
      <T.H1>Believe</T.H1>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function Build(props) {

  return (
    <S.Container>
      <T.H1>Build</T.H1>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export function Become(props) {

  return (
    <S.Container>
      <T.H1>Become</T.H1>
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
