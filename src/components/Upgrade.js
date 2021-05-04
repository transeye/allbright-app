import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Modal, Platform, Linking } from 'react-native';
import FastImage from 'react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import { BlurView } from 'expo-blur';
import * as R from 'ramda';

import * as f from '../utils/firebase';
import * as U from  './Utils';
import * as T from './Typography';
import LogoImage from '../assets/images/allbright-a.png';
import Button from './Button';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();
const VERSION = DeviceInfo.getVersion();
const BUILD = DeviceInfo.getBuildNumber();
const APP_NUM = VERSION + '.' + BUILD;


/**
 *
 *
 *
 */
export default function Upgrade() {

  const [ currUrl, setCurrUrl ] = React.useState();
  const [ isForce, setIsForce ] = React.useState();
  React.useEffect(() => { onCheck(); }, []);
  if (!isForce) return null;

  return (
    <Modal animationType={'slide'}>
      <S.Container>
        <Background />
        <S.InnerContainer>
          <T.H1C color={'white'}>
            New version available
          </T.H1C>
          <U.Space height={30} />
          <T.H3 color={'white'} textAlign={'center'}>
            This version of the app is out of date.
          </T.H3>
          <U.Space height={20} />
          <T.H3 color={'white'} textAlign={'center'}>
            Please update now so you can continue to
            make the most of AllBright experience.
          </T.H3>
          <S.Button
            isTertiary={true}
            name={'UPDATE'}
            onPress={onUpgrade}
          />
        </S.InnerContainer>
      </S.Container>
    </Modal>
  );

  /**
   *
   *
   *
   */
  async function onCheck() {

    const settings = await f.getOutAuth('settings', 'upgrade');
    const currSettings = settings[Platform.OS] || {};
    const isNotForce = !currSettings?.isForce
    const isSameVersion = currSettings?.version === APP_NUM;
    if (isNotForce || isSameVersion) return;

    setIsForce(true);
    setCurrUrl(currSettings.url);
  }

  /**
   *
   *
   *
   */
  async function onUpgrade() {

    Linking.openURL(currUrl);
  }
}


/**
 *
 *
 *
 */
function Background(props) {

  return (
    <S.ImageContainer>
      <FastImage
        style={{flex: 1}}
        resizeMode={'cover'}
        source={LogoImage}
      />
      <S.BlurWrapper
        tint={'dark'}
        intensity={10}
      />
    </S.ImageContainer>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  position: relative;
`;

S.ImageContainer = styled.View`
  background: rgb(6, 189, 182);
  position: relative;
  flex: 1;
`;

S.BlurWrapper = styled(BlurView)`
  position: absolute;
  width: 100%;
  height: 100%;
`;

S.InnerContainer = styled.View`
  z-index: 2;
  position: absolute;
  top: 0;
  width: 100%;
  height: 100%;
  padding-top: 150px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-horizontal: 15px;
  padding-bottom: 40px;
`;

S.Button = styled(Button)`
  margin-top: auto;
`;
