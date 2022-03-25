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
import ConnectButton from './ConnectButton';



export default function List(props) {

  const nav = Navi.useNavigation();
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
        <ConnectButton {...props} isOnList />
      </S.ActionContainer>
    </S.Container>
  );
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
