import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';

import * as Atoms from '../atoms';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import Button, { TinyButton } from '../components/Button';
import { BasicHeader } from '../components/Header';
import NotificationSettings from './NotificationSettings';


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
        <T.CXS opacity={0.5}>Email address</T.CXS>
        <T.CL>{userState.email}</T.CL>
        <U.Space height={20} />
        <T.CXS opacity={0.5}>First Name</T.CXS>
        <T.CL>{userState.firstName}</T.CL>
        <U.Space height={20} />
        <T.CXS opacity={0.5}>Last Name</T.CXS>
        <T.CL>{userState.lastName}</T.CL>
        <U.Space height={20} />
        <T.CXS opacity={0.5}>Phone number</T.CXS>
        <T.CL>{userState.phoneNumber ?? '-'}</T.CL>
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

      <S.SectionTitle>Notification settings</S.SectionTitle>
      <S.Section>
        <NotificationSettings />
      </S.Section>
    </S.Container>
  );


}



const S = {};

S.Container = styled.ScrollView`
  flex: 1;
`;

S.SectionTitle = styled(T.CM)`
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
