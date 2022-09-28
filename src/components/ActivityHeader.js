import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { ActionSheetIOS } from 'react-native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import dayjs from 'dayjs';

import config from '../../config';
import * as u from '../utils';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as T from './Typography';
import * as Icons from './Icons';
import ImageInitials from './ImageInitials';



export default function ActivityHeader(props) {

  const route = Navi.useRoute();
  const nav = Navi.useNavigation();
  const maybeActor = props.actor?.data;
  const userState = Recoil.useRecoilValue(A.userState);
  const time = dayjs(props.time).format('ddd DD MMMM HH:mm');
  const isPageActivity = (route.name === 'Activity');

  return (
    <S.Container>
      <S.TouchableOpacity onPress={onPressProfile}>
        <ImageInitials size={'mid'} {...maybeActor} />
        <S.InfoContainer>
          <S.SubInfoContainer>
            <T.H5>{maybeActor?.name}</T.H5>
            {maybeActor?.isAmbassador && (
              <S.IconContainer>
                <Icons.Ambassador />
              </S.IconContainer>
            )}
          </S.SubInfoContainer>
          <S.SubInfoContainer>
            {maybeActor?.isAmbassador && (
              <T.CS weight={600}>{' AllBright Ambassador | '}</T.CS>
            )}
            <T.CS>{time}</T.CS>
          </S.SubInfoContainer>
        </S.InfoContainer>
      </S.TouchableOpacity>
      {isPageActivity || (
        <S.IconWrapper onPress={onOptions}>
          <Icons.ThreeDots />
        </S.IconWrapper>
      )}
    </S.Container>
  );


  function onOptions() {

    const currOpts = [ 'Cancel', 'Report' ];
    const isAdmin = config.ALLBRIGHT === userState.id;
    const isMine = props.actor.id === userState.id;
    if (isAdmin || isMine) {currOpts.push('Delete');}

    const otps = {
      options: currOpts,
      cancelButtonIndex: 0,
      destructiveButtonIndex: 1,
    };

    ActionSheetIOS.showActionSheetWithOptions(otps, idx => {
      if (idx === 0) {return;}
      if (idx === 1) {return nav.navigate('Report', { type: 'feed', feed: props });}
      if (idx === 2) {return onDelete();}
    });
  }


  async function onDelete() {

    const payload = { id: props.id, type: 'public', name: 'base' };
    if (route.name === 'Group') {payload.name = route.params.id;}
    const authToken = await f.getAccessToken();
    const headers = { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json'  };
    const opts = { method: 'DELETE', headers, body: JSON.stringify(payload) };
    const PATH_URL = `${config.BASE_PATH}/api/stream/activity`;
    const [ _, error ] = await u.fetchy(PATH_URL, opts);
    if (error) {Sentry.captureException(error);}
  }


  function onPressProfile() {
    nav.navigate('Profile', { ...props.actor, ...maybeActor });
  }
}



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

S.SubInfoContainer = styled.View`
  display: flex;
  flex-direction: row;
`;

S.IconContainer = styled.View`
  margin: 0 5px;
`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-left: auto;
`;
