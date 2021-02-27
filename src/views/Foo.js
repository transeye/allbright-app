/**
 *
 *
 *
 */
import React from 'react';
import styled from 'styled-components/native';

import * as T from '../components/Typography';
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
      <Button onPress={() => props.navigation.push('Home')}>
        HOME
      </Button>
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
  align-items: center;
  justify-content: center;
`;
