import React from 'react';
import NetInfo from '@react-native-community/netinfo';
import DeviceInfo from 'react-native-device-info';
import styled from 'styled-components/native';
import * as T from './Typography';
import * as I from './Icons';

const NOTCH = DeviceInfo.hasNotch();

export default function OfflineMessage() {
  const [isOnline, setIsOnline] = React.useState(true);

  NetInfo.addEventListener((state) => {
    if (state.isInternetReachable && isOnline !== state.isInternetReachable) {
      setIsOnline(!!state.isInternetReachable);
    }
  });

  if (isOnline) return null;

  return (
    <S.Container>
      <T.CM>
        <I.Info />
        {'  '}Important notice
      </T.CM>
      <T.CM>Your device is not connected to the internet. Any changes you make in the app will not be saved.</T.CM>
    </S.Container>
  );
}


const S = {};


S.Container = styled.View`
  background-color: ${(p) => p.theme.bg.info};
  padding: 15px;
  padding-top: ${NOTCH ? 60 : 15}px;
  height: ${NOTCH ? 145 : 100}px;
`;
