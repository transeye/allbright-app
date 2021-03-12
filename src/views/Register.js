import React from 'react';
import styled from 'styled-components/native';
import { Keyboard } from 'react-native';

import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import Input from '../components/Input';
import { BasicHeader } from '../components/Header';


/**
 *  Register
 *
 *
 *
 */
export default function Register(props) {

  return (
    <S.Container>
      <BasicHeader name={'Register'} />
      <S.ScrollView>
        <U.Space height={10} />
        <T.H3>Account set-up</T.H3>
        <U.Space height={10} />
        <T.CM>
          We just need a few details
          to set up your account
        </T.CM>
        <U.Space height={20} />
        <Input holder={'First name'} />
        <U.Space height={10} />
        <Input holder={'Last name'} />
        <U.Space height={10} />
        <Input holder={'Email address'} />
        <U.Space height={10} />
        <Input holder={'Location'} />
        <U.Space height={10} />
        <Input holder={'Phone number (optional)'} />
        <U.Space height={10} />
        <Input holder={'Set password'} />
      </S.ScrollView>
      <S.SubContainer>
        <Button onPress={onPress}>
          <T.C>SIGN UP</T.C>
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onPress() {
    props.navigation.push('Welcome');
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity.attrs(props => ({
  onPress: Keyboard.dismiss,
  activeOpacity: 1,
}))`
  flex: 1;
  background: rgb(249, 244, 241);
`;

S.ScrollView = styled.ScrollView`
  padding: 0px 15px;
  flex: 1;
`;

S.SubContainer = styled.View`
  height: 100px;
  background: white;
  padding: 0px 15px;
  padding-top: 10px;
  border-color: rgb(242, 231, 223);
  border-top-width: 1px;
  background: rgb(255, 255, 255);
`;
