import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import * as Navi from '@react-navigation/native';

import * as u from '../utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import ImageInitials from '../components/ImageInitials';
import Button, { TinyButton } from '../components/Button';


/**
 *
 *
 *
 */
export default function List(props) {

  const nav = Navi.useNavigation();
  const { contents: ids } = Recoil.useRecoilValueLoadable(Atoms.connIds);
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

  /**
   *
   *
   *
   */
  function getInnerAction() {

    const id = props.uid ?? props.id;
    const { state, isMe } = ids[id] ?? {};
    const onPressChat = () => nav.navigate('ChatPane', {members: [props]});
    if (state === 'ACCEPTED') return (<TinyButton name={'MESSAGE'} onPress={onPressChat} />);
    if (state === 'PENDING' && isMe) return (<TinyButton name={'REQUESTED'} />);
    if (state === 'PENDING' && !isMe) return (<S.Button name={'ACCEPT'} isLoading={isLoading} onPress={onAccept} />);
    return null;
  }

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
}


/**
 *
 *
 *
 */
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
