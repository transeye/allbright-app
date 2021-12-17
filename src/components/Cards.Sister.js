import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';
import dayjs from 'dayjs';

import * as c from '../constants';
import * as f from '../utils/firebase';
import * as u from '../utils';
import * as A from '../atoms';
import * as I from './Icons';
import * as U from './Utils';
import * as T from './Typography';
import * as Imgs from '../assets/example/_index.js';
import ImageInitials from './ImageInitials';
import ConnectButton from './ConnectButton';



Sister.defaultProps = {
  displayName: 'Foo Bar',
  jobTitle: 'Manager',
  jobCompany: 'Lui',
};



export default function Sister(props) {

  const nav = Navi.useNavigation();

  return (
    <S.Container onPress={() => {
      nav.navigate('Profile', props);
      onMemberPress();
    }}>
      <ImageInitials size={'pxl'} {...props} />
      <U.Space height={10} />
      <T.H4 numberOfLines={1} textAlign={'center'}>
        {props.displayName ?? props.name}
      </T.H4>
      <T.C numberOfLines={3} opacity={0.7} textAlign={'center'}>
        {getSomeJob()}
      </T.C>
      <U.Space height={25} />
      <S.ConnectButton id={props.id} />
    </S.Container>
  );


  function getSomeJob() {

    const ini = (props?.jobTitle || props?.jobLevel || '').trim();
    const end = (props?.jobIndustry || props?.jobCompany || '').trim();
    return [ini, end].join(' · ');
  }

  async function onMemberPress(){
    await analytics().logEvent('Connect', {
      action: 'View Sister Profile',
    });
  }
}


const S = {};

S.Container = styled.TouchableOpacity`
  width: 200px;
  height: 300px;
  padding: 20px 10px 15px 10px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-right: 10px;
  border-radius: 5px;
  border-width: 0.5px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
`;

S.ConnectButton = styled(ConnectButton)`
  margin-top: auto;
`;
