import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';

import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import * as Atoms from '../atoms';


/**
 *
 *
 *
 */
export default function Membership(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);

  return (
    <S.Container>
      <BasicHeader {...props} name={'Membership'} />
      <S.Section>
        <T.XS>Membership status</T.XS>
        <U.Row>
          <S.Color isPaid={userState.isPaid} />
          <U.Space width={10} />
          <T.CL opacity={1}>{userState.isPaid ? 'Active' : 'No Subscription'}</T.CL>
        </U.Row>
        {userState.isPaid && (
          <React.Fragment>
            <U.Space height={20} />
            <T.XS>Membership type</T.XS>
            <T.CL opacity={1}>
              Digital Membership
            </T.CL>
            <U.Space height={20} />
            <T.XS>Payment plan</T.XS>
            <T.CL opacity={1}>
              Monthly
            </T.CL>
            <U.Space height={20} />
            <T.XS>Next payment date</T.XS>
            <T.CL opacity={1}>
              20/07/20
            </T.CL>
          </React.Fragment>
        )}
      </S.Section>
      <S.TouchSection onPress={onPressAction}>
        <T.C>{userState.isPaid ? 'CANCEL MEMBERSHIP' : 'JOIN ALLBRIGHT DIGITAL'}</T.C>
        <I.ShortArrow transform={[{ rotate: '180deg' }]} />
      </S.TouchSection>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onPressAction() {

    if (!userState.isPaid) return nav.navigate('Subscribe');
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
