import React from 'react';
import styled from 'styled-components';
import { Modal } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getTrackingStatus, requestTrackingPermission } from 'react-native-tracking-transparency';

import config from '../../config';
import Button from './Button';
import * as c from '../constants';
import * as T from './Typography';

const LINK_POLICY = `${config.BASE_PATH}/privacy`;
const NOTCH = DeviceInfo.hasNotch();

export default function Privacy() {
  let [trackingAccepted, setTrackingAccepted] = React.useState(getTracking());

  return (
    <React.Fragment>
      {trackingAccepted._W === false &&
        <Modal transparent={true} animationType={'slide'}>
          <S.SuperContainer>
            <S.HeaderContainer>
              <S.Container>
                <T.H2>
                  Updates to App Analytics
                </T.H2>
              </S.Container>
            </S.HeaderContainer>

            <S.InnerContainer>
              {getPrivacyPolicy()}
            <Button onPress={onAccept} >
              OK
            </Button>
            </S.InnerContainer>
          </S.SuperContainer>

        </Modal>
       }
    </React.Fragment>
  );

  async function onAccept() {
    await AsyncStorage.setItem(c.CAN_TRACK, 'true');

    const trackingStatus = await requestTrackingPermission();
    // if (trackingStatus === 'authorized' || trackingStatus === 'unavailable') {
    //   // enable tracking features
    // }
    setTrackingAccepted(true);

  }

  async function getTracking() {
    const trackingStatus = await getTrackingStatus();
    if (trackingStatus === 'not-determined') return false;

    const localTrackingAccepted = await AsyncStorage.getItem(c.CAN_TRACK);
    if (trackingStatus === 'unavailable' && localTrackingAccepted !== 'true') return false;

    return true;
  }

  function getPrivacyPolicy() {
    return    (
      <S.Container>
          <TT.PageText>
            We have recently made some updates to how we track analytics on our iOS app, to better understand your use of our platform and to give everyone the best possible experience.
          </TT.PageText>
          <TT.PageText>
            Additionally, for Users on iOS 14.5 and above, once you click 'OK' you will be asked grant or deny access for us to track your activity.
            If you choose to allow, this data will be used to allow AllBright to understand how you found out about our app.
          </TT.PageText>
          <TT.PageText>
            For more information on how we store and process your data, please see our Terms of Use and <TT.Link onPress={() => RN.Linking.openURL(LINK_POLICY)}>Privacy Policy</TT.Link>.
          </TT.PageText>
      </S.Container>
    );
  }
}

const S = {};

S.SuperContainer = styled.View`
flex: 1;
width: 100%;
height: 100%;
background: rgba(0, 0, 0, 0.2);
`;

S.HeaderContainer = styled.View`
margin-top: ${NOTCH ? 80 : 50}px;
background: ${p => p.theme.bg.primo};
border-top-left-radius: 10px;
border-top-right-radius: 10px;
padding-top: 40px;
`;

S.InnerContainer = styled.ScrollView`
flex: 1;
position: relative;
background: ${p => p.theme.bg.primo};
border-top-left-radius: 10px;
border-top-right-radius: 10px;
padding: 0px 15px;
`;

S.Container = styled.View`
display: flex;
flex-direction: column;
align-items: center;
padding-top: 10px;
padding-bottom: 40px;
`;


S.Header = styled.View`
display: flex;
flex-direction: row;
margin-bottom: 25px;
`;

const TT = {};

TT.PageText = styled(T.CMX)`
margin-bottom: 25px;
text-align: center
`;

TT.Link = styled(T.Link)`
font-size: 16px
`;
