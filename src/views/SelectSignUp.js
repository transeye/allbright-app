import React, {useEffect} from 'react';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';

import * as c from '../constants';
import Button from '../components/Button';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import {Space} from '../components/Utils';

export default function SelectSignUp() {
  const nav = Navi.useNavigation();
  const [signUpType, setSignUpType] = React.useState('');

  useEffect(() => {
    onLoad();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(c.SIGNUP_TYPE, signUpType || '');
  }, [signUpType]);

  return (
    <S.Container>
      <BasicHeader name={'Sign up for AllBright'} />
      <S.ScrollView>
        <S.SignUpOption
          onPress={() => setSignUpType('DIGITAL_PLUS')}
          isSelected={signUpType === 'DIGITAL_PLUS'}>
          <T.H4>AllBright Digital+ (from £8.33/mo)</T.H4>
          <Space height={20} />
          <T.CM>
            Connect with other members, access events online and IRL as well as
            170+ online courses, industry advice and exclusive partner offers.
          </T.CM>
        </S.SignUpOption>

        <S.SignUpOption
          onPress={() => setSignUpType('DIGITAL_FREE')}
          isSelected={signUpType === 'DIGITAL_FREE'}>
          <T.H4>AllBright Digital (free)</T.H4>
          <Space height={20} />
          <T.CM>
            Our free, lighter version of AllBright Digital+ provides weekly
            newsletters, articles, and access to some online events and groups.
            You can upgrade at any time.
          </T.CM>
        </S.SignUpOption>

        <Space height={26} />
        <Button disabled={!signUpType} onPress={() => { nav.push('Register'); }}>Continue</Button>

        <S.LoginLink>
          <T.CM>Already have an account?</T.CM>
          <T.CM weight={'bold'}>
            <Navi.Link to="/Login">Log in</Navi.Link>
          </T.CM>
        </S.LoginLink>
      </S.ScrollView>
    </S.Container>
  );

  async function onLoad() {
    const currentSignUpType = await AsyncStorage.getItem(c.SIGNUP_TYPE);
    setSignUpType(currentSignUpType);
  }

}

const S = {};

S.Container = styled.View`
  background: ${(p) => p.theme.bg.base};
`;

S.ScrollView = styled.ScrollView`
  padding: 25px 15px;
`;

S.SignUpOption = styled.TouchableOpacity`
  border: 2px solid ${(p) => p.theme.bg.overlay};
  margin: 13px 0;
  padding: 25px;
  background: ${(p) => (p.isSelected ? p.theme.bg.card : p.theme.bg.base)};
`;

S.LoginLink = styled.View`
  flex-direction: row;
  justify-content: space-between;
  width: 210px;
  margin: 26px auto 0px;
`;
