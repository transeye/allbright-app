import React from 'react';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';

import * as I from '../components/Icons';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import ImageInitials from '../components/ImageInitials';
import ConnectButton from './ConnectButton';

Pending.defaultProps = {
  isMe: false,
  displayName: 'Jane Bloggs',
};



export default function Pending(props) {

  const nav = Navi.useNavigation();
  const onProfile = () => nav.navigate('Profile', props.user);

  return (
    <S.Container onPress={onProfile}>
      <S.Close>
        <I.Cross width={30} height={30} />
      </S.Close>
      <ImageInitials size={'pxl'} {...props.user} />
      <U.Space height={10} />
      <T.H5 numberOfLines={1} textAlign={'center'}>
        {props.user?.displayName ?? props.user?.name}
      </T.H5>
      <U.Space height={5} />
      <T.CM numberOfLines={1} textAlign={'center'} opacity={0.7}>
        {props.user?.jobTitle}
      </T.CM>
      <U.Space height={5} />
      <T.CM numberOfLines={1} textAlign={'center'} opacity={0.7}>
        {props.user?.jobCompany?.toUpperCase()}
      </T.CM>
      <S.ConnectButton id={props.user.id} />
    </S.Container>
  );
}



const S = {};

S.Container = styled.TouchableOpacity`
  width: 200px;
  height: 300px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.card};
  margin-right: 10px;
  padding: 20px 10px;
  border-radius: 5px;
  border-color: ${p => p.theme.bg.overlay};
  border-width: 0.5px;
`;

S.Close = styled.TouchableOpacity`
  position: absolute;
  right: 2px;
  top: 2px;
`;

S.ConnectButton = styled(ConnectButton)`
  margin-top: 20px;
`;
