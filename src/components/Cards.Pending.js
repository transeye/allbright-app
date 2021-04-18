import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import * as Navi from '@react-navigation/native';

import * as c from '../constants';
import * as u from '../utils';
import * as firebase from '../utils/firebase';
import * as H from '../utils/hooks';
import * as I from '../components/Icons';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Imgs from '../assets/example/_index.js';
import * as Atoms from '../atoms';
import ImageInitials from '../components/ImageInitials';
import Button, { TinyButton } from '../components/Button';


/**
 *
 *
 *
 */
const FAKE_IMGS = [ Imgs.AA, Imgs.AJ, Imgs.CE, Imgs.AC ];


/**
 *
 *
 *
 */
Pending.defaultProps = {
  isMe: undefined,
  displayName: 'Foo Bar',
  jobTitle: 'Manager',
  jobCompany: 'Lui',
};


/**
 *
 *
 *
 */
export default function Pending(props) {

  // console.log(`Pending:props`, props);
  const nav = Navi.useNavigation();
  const onProfile = () => nav.navigate('Profile', props.user);
  const [ connIds, setConnsIds ] = Recoil.useRecoilStateLoadable(Atoms.connIds);
  const [ isLoading, setIsLoading ] = React.useState(false);

  return (
    <S.Container onPress={onProfile}>
      <S.Close onPress={onReject}>
        <I.Cross width={30} height={30} />
      </S.Close>
      <ImageInitials size={'pxl'} {...props.user} />
      <U.Space height={10} />
      <T.H4 numberOfLines={1} textAlign={'center'}>
        {props.user?.displayName ?? props.user?.name}
      </T.H4>
      <U.Space height={5} />
      <T.C numberOfLines={1} textAlign={'center'} color={'rgb(65, 65, 67)'} opacity={0.7}>
        {props.user?.jobTitle}
      </T.C>
      <U.Space height={5} />
      <T.C numberOfLines={1} textAlign={'center'} color={'rgb(65, 65, 67)'} opacity={0.7}>
        {props.user?.jobCompany?.toUpperCase()}
      </T.C>
      <U.Space height={20} />
      {props.isMe ? (
        <S.FadeButton name={'REQUESTED'} />
      ) : (
        <S.Button isLoading={isLoading} name={'ACCEPT'} onPress={onAccept} />
      )}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onAccept() {

    setIsLoading(true);
    await u.pause(1000);
    const currConn = connIds.contents[props.user.id];
    await firebase.patch('connections', currConn.id, {state: 'ACCEPTED'});
    currConn.state = 'ACCEPTED';
    const nextConnsIds = { ...connIds.contents, [props.user.id]: currConn };
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_IDS, JSON.stringify(nextConnsIds));
    setConnsIds(nextConnsIds);
    setIsLoading(false);
  }

  /**
   *
   *
   *
   */
  async function onReject() {}
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  width: 200px;
  height: 300px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.primo};
  margin-right: 10px;
  padding: 20px 10px;
  border-radius: 5px;
  border-color: ${p => p.theme.bg.due};
  border-width: 0.5px;
`;

S.Close = styled.TouchableOpacity`
  position: absolute;
  right: 2px;
  top: 2px;
`;

S.Button = styled(Button)`
  margin-top: auto;
  width: 100px;
  height: 35px;
`;

S.FadeButton = styled(Button)`
  margin-top: auto;
  width: 110px;
  height: 35px;
  background: rgb(137, 137, 137);
`;
