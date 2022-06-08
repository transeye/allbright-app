import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Dimensions, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';

import * as U from './Utils';
import * as T from './Typography';
import * as I from './Icons';
import * as Imgs from '../assets/example/_index.js';
import * as Atoms from '../atoms';
import Button from './Button';

export default function Mentorship(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);

  return (
    <S.Container>
      <FastImage style={SS.img} source={Imgs.EH} />
      <S.PaddingContainer>
        <T.CL>
          Mentor Matching is one of the most impactful ways to 
          build critical leadership qualities. Take the next step in 
          your career and start shaping your future.
        </T.CL>
        {getButtonState()}
        {props.noLine || (
          <React.Fragment>
            <U.Space height={20} />
            <S.Line height={2} />
            <U.Space height={10} />
          </React.Fragment>
        )}
      </S.PaddingContainer>
    </S.Container>
  );


  function getButtonState() {

    // if (userState.isPaid) {
    //   return <S.Button onPress={onPress}>Meet your matches</S.Button>;
    // }


    return <S.Button onPress={onPress}>Mentor Matching</S.Button>;

    return (
      <S.Button onPress={onPress}>
        Upgrade to unlock
        <U.Space width={5} />
        <II.Lock fill={'white'} />
      </S.Button>
    );
  }


  async function onPress() {

    if (userState.isPaid) {
      await analytics().logEvent('Connect', {
        action: 'Click Sisterhood Matching',
      });
      return nav.navigate('SisterMatching');
    }
    // nav.navigate('Subscribe');
    nav.navigate('MentorMatching');
  }
}



const SS = StyleSheet.create({
  img: { width: Dimensions.get('window').width, height: 185 },
});


const S = {};

S.Container = styled.View`

`;

S.PaddingContainer = styled.View`
  padding: 10px 15px;
`;

S.Button = styled(Button)`
  width: 220px;
  margin-right: auto;
  margin-top: 10px;
`;

S.Line = styled.View`
  height: ${p => p.height ?? 10}px;
  background: ${p => p.theme.bg.due};
  width: ${p => p.width ?? '100%'};
  border-radius: 3px;
  margin-bottom: 15px;
`;



const II = {};

II.Lock = styled(I.Lock)`
  margin-top: -2px;
`;
