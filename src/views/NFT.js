import React from 'react';
import styled from 'styled-components/native';
import { StatusBar, Platform, Keyboard, Dimensions, StyleSheet } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';

import Button from '../components/Button';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import { BasicHeader } from '../components/Header';
import FastImage from 'react-native-fast-image';

import * as Imgs from '../assets/example/_index.js';


const NOTCH = DeviceInfo.hasNotch();

export default function NFT(props) {

  const nav = Navi.useNavigation();
  const claiming = props?.route?.params?.claimMembership;

  return (
    <S.SuperContainer>
      <StatusBar animated={true} hidden={false} />
      <S.Container onPress={Keyboard.dismiss} activeOpacity={1}>
        <BasicHeader {...props} name={'NFT'} />
        <S.InnerContainer>
          <U.Space height={26} />
          <S.Row>
            <FastImage style={SS.img} source={Imgs.NFT1} />
            <FastImage style={SS.img} source={Imgs.NFT2} />
          </S.Row>
          <S.Row>
            <FastImage style={SS.img} source={Imgs.NFT4} />
            <FastImage style={SS.img} source={Imgs.NFT3} />
          </S.Row>
          {claiming && <T.H4>Thank you for minting one of our AllBright Sisters!</T.H4>}
          <U.Space height={10} />
          <T.CM weight={'bold'}>Unfortunately MetaMask is not currently supported in our mobile app.</T.CM>
          <U.Space height={10} />
          {claiming ?
          <T.CM>Please reopen this page on a laptop or computer to claim your complimentary membership!</T.CM> :
          <T.CM>Please reopen this page on a laptop or computer.</T.CM>}
        </S.InnerContainer>
        <S.SubContainer>
          <Button
            name={'Back to membership'}
            onPress={nav.goBack}
          />
        </S.SubContainer>
      </S.Container>
    </S.SuperContainer>
  );
}

const SS = StyleSheet.create({
  img: { width: (Dimensions.get('window').width/2.5), height: (Dimensions.get('window').width/2.5) },
});

const S = {};

S.SuperContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: NOTCH ? -30 : -10,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.Row = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-evenly;
  margin-bottom: 20px;
`;

S.Container = styled.TouchableOpacity`
  flex: 1;
`;

S.InnerContainer = styled.View`
  position: relative;
  flex: 1;
  padding: 0px 10px;
`;

S.SubContainer = styled.View`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
  height: ${NOTCH ? 100 : 80}px;
  padding: 10px 15px;
  border-top-width: 1px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
`;
