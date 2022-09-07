import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import { Linking } from 'react-native';

import * as U from '../components/Utils';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import Button, { TinyButton } from '../components/Button';
import * as Atoms from '../atoms';
import AppSettings from './AppSettings';
import EmailNotificationSettings from './EmailNotificationSettings';


export default function AccountSettings(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);

  return (
    <S.Container>
      <BasicHeader {...props} name={'Account settings'}>
        <S.ButtonContainer>
          <S.TinyButton onPress={() => nav.push('AccountDetails.Edit')} name={'Edit'} />
        </S.ButtonContainer>
      </BasicHeader>
      <S.SectionTitle>Personal details</S.SectionTitle>
      <S.Section>
        <T.XS>Email address</T.XS>
        <T.CL opacity={1}>{userState.email}</T.CL>
        <U.Space height={20} />
        <T.XS>First Name</T.XS>
        <T.CL opacity={1}>{userState.firstName}</T.CL>
        <U.Space height={20} />
        <T.XS>Last Name</T.XS>
        <T.CL opacity={1}>{userState.lastName}</T.CL>
        <U.Space height={20} />
        <T.XS>Phone number</T.XS>
        <T.CL opacity={1}>{userState.phoneNumber ?? '-'}</T.CL>
        <U.Space height={20} />
      </S.Section>

      {!userState.isClub ? (
        <S.Section>
          <Button isSecondary onPress={() => nav.navigate('DeleteAccount')}>
            Delete account
          </Button>
        </S.Section>
      ) : null}

      <S.Section />

      <S.SectionTitle>Email settings</S.SectionTitle>
      <S.Section>
        <EmailNotificationSettings />
      </S.Section>

      <S.SectionTitle>Push notifications</S.SectionTitle>
      <S.Section>
        <AppSettings />
      </S.Section>
    </S.Container>
  );


}



const S = {};

S.Container = styled.ScrollView`
  flex: 1;
`;

S.SectionTitle = styled(T.CMB)`
  padding: 10px 15px;
  margin-top: 20px;
`;

S.Section = styled.View`
  background: ${p => p.theme.bg.card};
  padding: 10px 15px;
`;


S.ButtonContainer = styled.View`
    position: absolute;
    right: 15px;
`;

S.TinyButton = styled(TinyButton)`
`;
