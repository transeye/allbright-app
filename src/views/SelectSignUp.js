import React, {useEffect} from 'react';
import styled from 'styled-components/native';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';

import * as c from '../constants';
import Button from '../components/Button';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import {Space} from '../components/Utils';

export default function SelectSignUp() {
  const nav = Navi.useNavigation();
  const [signUpType, setSignUpType] = React.useState();

  useEffect(() => {
    onLoad();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(c.SIGNUP_TYPE, signUpType || '');
  }, [signUpType]);

  return (
    <S.Container>
      <BasicHeader  />
      <S.ScrollView>
        <T.H1C>Sign up for AllBright</T.H1C>
        <Space height={26} />

        <S.SignUpOption
          onPress={() => setSignUpType('DIGITAL_PLUS')}
          isSelected={signUpType === 'DIGITAL_PLUS'}>
          <T.H3>AllBright Digital+ (from £8.33/mo)</T.H3>
          <Space height={20} />
          <T.CM>
            Connect with other members, access events online and IRL as well as
            170_ online courses, industry advice and exclusice partner offers.
          </T.CM>
        </S.SignUpOption>

        <S.SignUpOption
          onPress={() => setSignUpType('DIGITAL_FREE')}
          isSelected={signUpType === 'DIGITAL_FREE'}>
          <T.H3>AllBright Digital (free)</T.H3>
          <Space height={20} />
          <T.CM>
            Our free, lighter version of AllBright Digital+ provides weekly
            newsletters, articles, and access to some online events and groups.
            You can upgrade at any time.
          </T.CM>
        </S.SignUpOption>

        <Space height={26} />
        <Button onPress={() => { nav.push('Register'); }}>CONTINUE</Button>

        <S.LoginLink>
          <T.CM>Already have an account?</T.CM>
          <T.CMB>
            <Navi.Link to="/Login">Log in</Navi.Link>
          </T.CMB>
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
  background: ${(p) => p.theme.bg.zero};
`;

S.ScrollView = styled.ScrollView`
  padding: 25px 15px;
`;

S.SignUpOption = styled.TouchableOpacity`
  border: 2px solid ${(p) => p.theme.bg.due};
  margin: 13px 0;
  padding: 25px;
  background: ${(p) => (p.isSelected ? p.theme.bg.primo : p.theme.bg.zero)};
`;

S.LoginLink = styled.View`
  flex-direction: row;
  justify-content: space-between;
  width: 210px;
  margin-top: 26px;
`;
