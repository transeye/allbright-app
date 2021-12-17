import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';
import dayjs from 'dayjs';

import config from '../../config';
import * as u from '../utils';
import * as f from '../utils/firebase';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as A from '../atoms';
import ImageInitials from '../components/ImageInitials';
import Button, { TinyButton } from '../components/Button';



export default function List(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(A.userState);
  const [ connIds, setConnsIds ] = Recoil.useRecoilState(A.connIds);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const onPressInfo = () => nav.navigate('Profile', props);
  const desc = [props.jobTitle, props.jobCompany].filter(e => e).join(' - ');
  const name = props.displayName ?? props.name;

  return (
    <S.Container onPress={onPressInfo}>
      <ImageInitials size={'big'} {...props} />
      <S.InfoContainer onPress={onPressInfo}>
        <T.H4>{name}</T.H4>
        {!!desc && <T.CS>{u.trimStr(desc, 25)}</T.CS>}
      </S.InfoContainer>
      <S.ActionContainer>
        {getInnerAction()}
      </S.ActionContainer>
    </S.Container>
  );


  function getInnerAction() {

    const id = props.uid ?? props.id;
    const { state, isMe } = connIds[id] ?? {};
    if (id === config.ALLBRIGHT) return (<TinyButton name={'MESSAGE'} onPress={onPressChat} />);
    if (state === 'ACCEPTED') return (<TinyButton name={'MESSAGE'} onPress={onPressChat} />);
    if (state === 'PENDING' && isMe) return (<TinyButton name={'REQUESTED'} />);
    if (state === 'PENDING' && !isMe) return (<S.Button name={'ACCEPT'} isLoading={isLoading} onPress={onAccept} />);
    return <TinyButton isLoading={isLoading} onPress={onConnect}><I.Profile /></TinyButton>;
  }


  async function onPressChat() {

    await analytics().logEvent('Connect', {
      action: 'Message User',
    });

    nav.navigate('ChatPane', {members: [props]});
  }

  async function onAccept() {

    setIsLoading(true);
    const id = props.uid ?? props.id;
    const currConn = {...connIds[id], state: 'ACCEPTED'};
    await f.patch('connections', currConn.id, {state: 'ACCEPTED'});
    setConnsIds({ ...connIds, [id]: currConn });

    await analytics().logEvent('Connect', {
      action: 'Accept User',
    });

    setIsLoading(false);
  }


  async function onConnect() {

    const payload = {
      id: u.getRandomStr(28),
      createdAt: dayjs().unix(),
      receiverId: (props.uid ?? props.id),
      requesterId: userState.id,
      state: 'PENDING',
    };

    setIsLoading(true);
    const result = await f.create('connections', payload.id, payload);
    const nextConnsIds = { ...connIds, [payload.receiverId]: { isMe: true, state: 'PENDING', id: payload.id } };
    setConnsIds(nextConnsIds);

    await analytics().logEvent('Connect', {
      action: 'Add User',
    });

    setIsLoading(false);
  }
}



const S = {};

S.Container = styled.TouchableOpacity`
  width: 100%;
  display: flex;
  flex-direction: row;
  padding-top: 15px;
  padding-horizontal: 15px;
`;

S.InfoContainer = styled.View`
  margin-left: 10px;
`;

S.ActionContainer = styled.View`
  margin-left: auto;
`;

S.Button = styled(Button)`
  width: 80px;
  height: 38px;
`;
