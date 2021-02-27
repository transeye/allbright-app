/**
 *
 *
 *
 */
import React from 'react';
import styled from 'styled-components/native';

import firebase from '../../firebase.client';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import Input from '../components/Input';


/**
 *
 *
 *
 */
export default function Home(props) {

  return (
    <S.Container>
      <T.H1>Home</T.H1>
      <Icons.Close scale={1.5} fill={'rgb(0, 0, 0)'} />
      <Button onPress={onPress}>FOO</Button>
      <Input animatedLabel={'Input'} />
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
