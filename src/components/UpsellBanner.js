import React from "react";
import styled from 'styled-components';
import * as Recoil from 'recoil';
import * as Nav from '@react-navigation/native';

import * as A from '../atoms';
import * as U from './Utils'
import * as T from './Typography';
import * as I from './Icons';

export default function PromoStrip() {

  const nav = Nav.useNavigation();

  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);

  if (userState.isPaid) return null;

  return (
    <React.Fragment>
      <S.BannerContainer onPress={() => nav.push('Subscribe')}>
        <S.AllBrightPlusIcon invertedPlus />
        <U.Space height={3} />
        <T.H3Rox>Upgrade to AllBright Plus.</T.H3Rox>
        <U.Space height={5} />
        <T.CS>Sign up to our premium membership to take your career to the next level.</T.CS>
      </S.BannerContainer>
    </React.Fragment>
  );
}


const S = {};

S.AllBrightPlusIcon = styled(I.AllBrightPlus)`
  margin: 0 0 0 -5px;
`;

S.BannerContainer = styled.TouchableOpacity`
  position: relative;
  background: ${p => p.theme.colours.plusLime};
  display: flex;
  padding: 12px 20px;
  shadowOpacity: 0.2;
`;