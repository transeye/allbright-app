import React from 'react';
import styled from 'styled-components/native';

import * as Icons from '../components/Icons';
import * as T from '../components/Typography';
import ImageInitials from '../components/ImageInitials';


/**
 *
 *
 *
 */
export default function Profile(props) {

  const params = props.route.params;

  return (
    <S.Container>
      <S.Header>
        <S.IconWrapper bg={'transparent'} onPress={onPress}>
          <Icons.ShortArrow />
        </S.IconWrapper>
        <T.H2>{params.name}</T.H2>
      </S.Header>
      <S.ScrollView>
        <S.InfoContainer>
          <S.ImageWrapper>
            <ImageInitials size={'tx'} {...params} />
          </S.ImageWrapper>
        </S.InfoContainer>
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
  display: flex;
  align-items: center;
  padding-top: 40px;
  background: rgb(0, 200, 0);
  border-radius: 10px;
`;

S.ImageWrapper = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: white;
  margin-bottom: -100px;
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
