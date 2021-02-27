/**
 *
 *
 *
 */
import React from 'react';
import styled from 'styled-components/native';

import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';


/**
 *
 *
 *
 */
export default function Foo(props) {

  return (
    <S.Container>
      <T.H1>Foo</T.H1>
      <Icons.Close scale={1.5} fill={'rgb(0, 0, 0)'} />
      <Button onPress={onPress}>HOME</Button>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onPress() {
    props.navigation.push('Foo');
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
`;
