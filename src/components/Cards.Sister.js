import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';
import dayjs from 'dayjs';

import * as c from '../constants';
import * as f from '../utils/firebase';
import * as u from '../utils';
import * as I from '../components/Icons';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Imgs from '../assets/example/_index.js';
import ImageInitials from '../components/ImageInitials';
import Button from '../components/Button';
import * as Atoms from '../atoms';


/**
 *
 *
 *
 */
Sister.defaultProps = {
  displayName: 'Foo Bar',
  jobTitle: 'Manager',
  jobCompany: 'Lui'
};


/**
 *
 *
 *
 */
export default function Sister(props) {

  const nav = Navi.useNavigation();
  const [ connIds, setConnsIds ] = Recoil.useRecoilStateLoadable(Atoms.connIds);
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(false);

  return (
    <S.Container onPress={() => nav.navigate('Profile', props)}>
      <ImageInitials size={'pxl'} {...props} />
      <U.Space height={10} />
      <T.H4 numberOfLines={1} textAlign={'center'}>
        {props.displayName ?? props.name}
      </T.H4>
      <T.C numberOfLines={3} opacity={0.7} textAlign={'center'}>
        {getSomeJob()}
      </T.C>
      <U.Space height={25} />
      <S.Button isLoading={isLoading} onPress={onConnect}>
        <T.C color={'rgb(255, 255, 255)'}>CONNECT</T.C>
        <U.Space width={5} />
        <I.Profile fill={'rgb(255, 255, 255)'} />
      </S.Button>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onConnect() {

    const payload = {
      id: u.getRandomStr(28),
      createdAt: dayjs().unix(),
      receiverId: props.id,
      requesterId: userState.id,
      state: 'PENDING',
    };

    setIsLoading(true);
    const result = await f.create('connections', payload.id, payload);
    const nextConnsIds = { ...connIds.contents, [props.id]: { isMe: true, state: 'PENDING', id: payload.id } };
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_IDS, JSON.stringify(nextConnsIds));
    setConnsIds(nextConnsIds);
    setIsLoading(false);
  }

  /**
   *
   *
   *
   */
  function getSomeJob() {

    const ini = (props.jobTitle ?? props.jobLevel).trim();
    const end = (props.jobIndustry ?? props.jobCompany).trim();
    return [ini, end].join(' · ');
  }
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
  padding: 20px 10px 10px 10px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.primo};
  margin-right: 10px;
  border-radius: 5px;
  border-color: ${p => p.theme.bg.due};
  border-width: 0.5px;
`;

S.Button = styled(Button)`
  margin-top: auto;
  height: 35px;
  width: 155px;
`;
