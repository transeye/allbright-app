import React from 'react';
import styled from 'styled-components/native';
import { ActionSheetIOS } from 'react-native';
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
  const nav = Navi.useNavigation();
  const maybeActor = props.actor?.data;
  const time = dayjs(props.time).format('ddd DD MMMM HH:mm');
  const isPageActivity = (route.name === 'Activity');

  return (
    <S.Container>
      <S.TouchableOpacity onPress={onPressProfile}>
        <ImageInitials size={'mid'} {...maybeActor} />
        <S.InfoContainer>
          <T.H4 color={'rgb(0, 0, 0)'}>
            {maybeActor?.name}
          </T.H4>
          <T.CS>{time}</T.CS>
        </S.InfoContainer>
      </S.TouchableOpacity>
      {isPageActivity || (
        <S.IconWrapper onPress={onOptions}>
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
  function onOptions() {

    const otps = {
      options: [ 'Cancel', 'Report' ],
      cancelButtonIndex: 0,
      destructiveButtonIndex: 1,
    };

    ActionSheetIOS.showActionSheetWithOptions(otps, idx => {
      if (idx === 0) return;
      nav.navigate('Report', { type: 'feed', feed: props });
    });
  }

  /**
   *
   *
   *
   */
  function onPressProfile() {
    nav.navigate('Profile', { ...props.actor, ...maybeActor });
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

S.TouchableOpacity = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
`;

S.InfoContainer = styled.View`
  margin-left: 10px;

`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-left: auto;
`;
