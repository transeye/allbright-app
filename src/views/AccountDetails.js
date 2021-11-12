import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';

import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import * as Atoms from '../atoms';



export default function AccountDetails(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);

  return (
    <S.Container>
      <BasicHeader {...props} name={'Account Details'} />
      <S.Section>
        <T.XS>First Name</T.XS>
        <T.CL opacity={1}>{userState.firstName}</T.CL>
        <U.Space height={20} />
        <T.XS>Last Name</T.XS>
        <T.CL opacity={1}>{userState.lastName}</T.CL>
        <U.Space height={20} />
        <T.XS>Email address</T.XS>
        <T.CL opacity={1}>{userState.email}</T.CL>
        <U.Space height={20} />
        <T.XS>Phone number</T.XS>
        <T.CL opacity={1}>{userState.phoneNumber ?? '-'}</T.CL>
        <U.Space height={20} />
        <T.XS>City</T.XS>
        <T.CL opacity={1}>{userState.city ? userState.city : '-'}</T.CL>
        <U.Space height={20} />
        <T.XS>Country</T.XS>
        <T.CL opacity={1}>{userState.country ? userState.country : '-'}</T.CL>
      </S.Section>
    </S.Container>
  );


  function onPressAction() {

    if (!userState.isPaid) return nav.navigate('Subscribe');
  }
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

S.TouchSection = styled.TouchableOpacity`
  background: ${p => p.theme.bg.primo};
  padding: 15px 15px;
  margin-top: 20px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

S.Color = styled.View`
  width: 8px;
  height: 8px;
  border-radius: 8px;
  background: ${p => p.isPaid ? 'rgb(6, 189, 182)' : 'rgb(235, 87, 87)'};
`;
