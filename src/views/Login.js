import React from 'react';
import styled from 'styled-components/native';
import { Keyboard } from 'react-native';


import firebase from '../../firebase.client';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import Input from '../components/Input';


/**
 *
 *
 *
 */
export default function Login() {

  return (
    <S.Container onPress={Keyboard.dismiss} activeOpacity={1}>
      <U.Space height={20} />
      <Input
        holder={'Email'}
        textContentType={'username'}
      />
      <U.Space height={10} />
      <Input
        holder={'Password'}
        textContentType={'password'}
        secureTextEntry={true}
      />
      <U.Space height={10} />
      <Button>
        <T.C>LOGIN</T.C>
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

S.Container = styled.TouchableOpacity`
  flex: 1;
  background: rgb(249, 244, 241);
  padding: 0px 16px;
`;
