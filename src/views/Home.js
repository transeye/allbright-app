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
export default function Home(props) {

  return (
    <S.Container>
      <T.H1>Home</T.H1>
      <Button onPress={() => props.navigation.push('Foo')}>
        FOO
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
