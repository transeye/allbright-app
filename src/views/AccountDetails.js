import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';

import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import Button, { TinyButton } from '../components/Button';
import * as Atoms from '../atoms';



export default function AccountDetails(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);

  return (
    <S.Container>
      <BasicHeader {...props} name={'Account Details'}>
        <S.ButtonContainer>
        <S.TinyButton onPress={() => nav.push('AccountDetails.Edit')} name={'Edit'} />
        </S.ButtonContainer>
      </BasicHeader>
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

      {!userState.isClub && !userState.isPaid ? (
        <S.Section>
          <Button isTertiary onPress={() => nav.navigate('DeleteAccount')}>
            Delete account ...
          </Button>
        </S.Section>
      ) : null}
    </S.Container>
  );


}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.Section = styled.View`
  background: ${p => p.theme.bg.primo};
  padding: 10px 15px;
  margin-top: 20px;
`;


S.ButtonContainer = styled.View`
    position: absolute;
    right: 15px;
`;

S.TinyButton = styled(TinyButton)`
`;
