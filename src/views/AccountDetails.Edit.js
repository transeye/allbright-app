import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import {  Platform } from 'react-native';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as u from '../utils';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import { TinyButton } from '../components/Button';
import { BasicHeader } from '../components/Header';
import Loading from '../components/Loading';

export default function AccountDetailsEdit() {

  const nav = Navi.useNavigation();
  const [userState, setUserState] = Recoil.useRecoilState(A.userState);
  const [isLoading, setIsLoading] = React.useState();
  const [firstName, setFirstName] = React.useState(userState.firstName);
  const [lastName, setLastName] = React.useState(userState.lastName);
  const [phoneNumber, setPhoneNumber] = React.useState(userState.phoneNumber);


  return (
    <S.Container>
      {isLoading && <Loading />}
      <BasicHeader name={'Edit Account Details'}>
        <S.TinyButton name={'Done'} isLoading={isLoading} onPress={onDone} />
      </BasicHeader>
      <S.KeyboardAvoidingView>
        <S.ScrollView>
          <T.CS>
            The safety of our Sisterhood is important to us. So, your email address and phone number won’t be visible on
            your profile.
          </T.CS>
          <U.Space height={10} />

          <T.CS>
            Need to change your email address? Please contact us directly at <T.CS weight={'bold'}>digital@allbright.co</T.CS > from
            the email address you have listed below.
          </T.CS>

          <U.Space height={30} />

          <T.CXS opacity={0.5} >Email address</T.CXS>
          <S.ReadOnly>{userState.email}</S.ReadOnly>
          <U.Space height={20} />

          <T.CXS opacity={0.5}>First name</T.CXS>
          <S.Input value={firstName} onChangeText={setFirstName} placeholder={'First name'} />
          <U.Space height={10} />

          <T.CXS opacity={0.5}>Last name</T.CXS>
          <S.Input value={lastName} onChangeText={setLastName} placeholder={'Last name'} />
          <U.Space height={10} />

          <T.CXS opacity={0.5}>Phone number</T.CXS>
          <S.Input value={phoneNumber} onChangeText={setPhoneNumber} placeholder={'Phone Number'} />
        </S.ScrollView>
      </S.KeyboardAvoidingView>
    </S.Container>
  );


  async function onDone() {
    setIsLoading(true);


    const payload = u.clean({
      firstName,
      lastName,
      phoneNumber,
   });


    await f.patch('users', userState.id, payload);
    const newUserState = await f.get('users', userState.id);
    const token = await f.getAccessToken();
    const opts = {headers: {authorization: `Bearer ${token}`}};
    await fetch(`${config.BASE_PATH}/api/user.firebase`, opts);


    await analytics().logEvent('User', {
      action: 'Edit Account Details',
      label: 'Update contact details',
    });

    await u.pause(1000);
    setUserState(newUserState);
    setIsLoading(false);
    nav.goBack();
 }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.TinyButton = styled(TinyButton)`
  position: absolute;
  right: 10px;
  width: 80px;
`;

S.ScrollView = styled.ScrollView.attrs(() => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 15,
  }],
}))`

`;

S.KeyboardAvoidingView = styled.KeyboardAvoidingView.attrs(() => ({
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.InnerContainer = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
`;

S.Input = styled.TextInput`
  height: 50px;
  font-family: 'HK Grotesk';
  margin-top: 10px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border: 0.5px solid ${p => p.theme.bg.overlay};
  border-radius: 4px;
  padding-left: 15px;
`;

S.ReadOnly = styled(T.CL)`
  padding: 10px;
  opacity: 1;
`;
