import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';

import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import * as AuthContext from '../components/AuthContext';
import Example from '../assets/images/41.png';


/**
 *
 *
 *
 */
const RANDOM = [

];


/**
 *
 *
 *
 */
export default function Profile(props) {

  const auth = React.useContext(AuthContext.Context);
  const params = props.route.params;

  return (
    <S.Container>
      <S.Header>
        <S.IconWrapper bg={'transparent'} onPress={onPress}>
          <Icons.ShortArrow />
        </S.IconWrapper>
        <T.H1B>{params?.name}</T.H1B>
      </S.Header>
      <S.ScrollView>
        <S.InfoContainer>
          <FastImage resizeMode={'cover'} source={Example} style={SS.image} />
          <S.ImageWrapper>
            <ImageInitials size={'tx'} {...params} />
          </S.ImageWrapper>
        </S.InfoContainer>
        <U.Space height={120} />
        <T.H2 style={{textAlign: 'center'}}>
          {params?.name}
        </T.H2>
        <U.Space height={10} />
        <S.ActionContainer>
          <Button isTertiary={true} style={{flex: 1}}>
            CONNECT
          </Button>
          <U.Space width={10} />
          <Button style={{flex: 1}}>
            MESSAGE
          </Button>
        </S.ActionContainer>
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onPress() {
    props.navigation.goBack();
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  image: {
    width: '100%',
    height: 220,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10
  }
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  position: relative;
  flex: 1;
`;

S.Header = styled.View`
  zIndex: 1;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100px;
  padding-top: 55px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.ScrollView = styled.ScrollView`
  background: rgb(255, 255, 255);
  padding: 0px 15px;
  padding-top: 120px;
`;

S.InfoContainer = styled.View`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 220px;
  background: rgb(0, 200, 0);
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
`;

S.ImageWrapper = styled.View`
  position: absolute;
  bottom: -100px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: white;
`;

S.IconWrapper = styled.TouchableOpacity`
  width: 50px;
  height: 38px;
  border-radius: 20px;
  background: ${props => props.bg ?? 'rgb(243, 233, 226)'};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-left: 5px;
  padding-right: 10px;
`;

S.ActionContainer = styled.View`
  display: flex;
  flex-direction: row;
`;
