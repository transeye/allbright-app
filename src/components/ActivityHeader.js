import React from 'react';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import dayjs from 'dayjs';

import * as T from './Typography';
import * as Icons from './Icons';
import ImageInitials from './ImageInitials';


/**
 *
 *
 *
 */
export default function ActivityHeader(props) {

  const route = Navi.useRoute();
  const navigation = Navi.useNavigation();
  const maybeActor = props.actor?.data;
  const time = dayjs(props.time).format('ddd DD MMMM HH:mm');
  const isPageActivity = (route.name === 'Activity');

  return (
    <S.Container>
      <ImageInitials size={'mid'} {...maybeActor} />
      <S.InfoContainer onPress={onPressProfile}>
        <T.H4 color={'rgb(0, 0, 0)'}>
          {maybeActor?.name}
        </T.H4>
        <T.CS>{time}</T.CS>
      </S.InfoContainer>
      {isPageActivity || (
        <S.IconWrapper onPress={onPress}>
          <Icons.ThreeDots />
        </S.IconWrapper>
      )}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onPress() {}

  /**
   *
   *
   *
   */
  function onPressProfile() {
    navigation.navigate('Profile', maybeActor);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  width: 100%;
  display: flex;
  flex-direction: row;
  padding: 5px 15px;
  padding-top: 15px;
  /* background: red; */
`;

S.InfoContainer = styled.TouchableOpacity`
  margin-left: 10px;

`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-left: auto;
`;
