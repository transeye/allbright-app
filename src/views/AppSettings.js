import React, { useState } from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Switch } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Sentry from '@sentry/react-native';
import * as Notifications from 'expo-notifications';
import * as R from 'ramda';

import config from '../../config';
import * as Atoms from '../atoms';
import * as f from '../utils/firebase';
import * as H from '../utils/hooks';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import confirmDeviceToken from '../utils/confirmDeviceToken';



export default function AppSettings(props) {
  const [userState, setUserState] = Recoil.useRecoilState(Atoms.userState);

  const [state, setState] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const [ currentPermissions, setCurrentPermissions ] = React.useState();
  const [ error, setError ] = React.useState('');
  const appState = H.useAppState();

  React.useEffect(() => {
    getNotificationStatus();
  }, [appState]);

  React.useEffect(() => {
    initialise();
  }, []);

  React.useEffect(() => {
    saveState();
  }, [state]);

  const isReceiveAll = state?.receiveAll;

  return (
    <S.Container>
      <BasicHeader {...props} name={'Settings'} />
      {isLoading ? (
        <>
          <U.Space height={40} />
          <ActivityIndicator size={'large'} />
        </>
      ) : (
        <>
          {state && (
            <S.Section>
              <T.CL>Push notifications</T.CL>
              <U.Space height={20} />
              <BinarySetting
                displayName="Receive all"
                value={isReceiveAll}
                onValueChange={() => onChange('receiveAll')}
              />
              <U.Space height={30} />
              <BinarySetting
                displayName="Connect requests"
                value={state.connectRequests}
                onValueChange={() => onChange('connectRequests')}
                disabled={isReceiveAll}
              />
              <U.Space height={20} />
              <BinarySetting
                displayName="Accepted connect requests"
                value={state.acceptedConnectRequests}
                onValueChange={() => onChange('acceptedConnectRequests')}
                disabled={isReceiveAll}
              />
              <U.Space height={20} />
              <BinarySetting
                displayName="Direct messages"
                value={state.directMessages}
                onValueChange={() => onChange('directMessages')}
                disabled={isReceiveAll}
              />
              <U.Space height={20} />
              <BinarySetting
                displayName="Group direct messages"
                value={state.groupDirectMessages}
                onValueChange={() => onChange('groupDirectMessages')}
                disabled={isReceiveAll}
              />
            </S.Section>
          )}
          <S.ErrorSection>
            <T.CM color='red'>{error}</T.CM>
          </S.ErrorSection>
        </>
      )}
    </S.Container>
  );

  async function getNotificationStatus(){
    const currPerm = await Notifications.getPermissionsAsync();
    setCurrentPermissions(currPerm);
    return currPerm.granted;
  }

  async function initialise() {
    const granted = await getNotificationStatus();
    if (granted) {
      initialiseSettings();
    } else {
      setState({
        receiveAll: false,
        connectRequests: false,
        acceptedConnectRequests: false,
        directMessages: false,
        groupDirectMessages: false,
      });
    }
    setIsLoading(false);
  }

  async function initialiseSettings() {
    const currentDeviceToken = await getCurrentDeviceToken();
    if (!userState.pushTokens) await confirmDeviceToken();
    let pushTokenInfo = userState.pushTokens.find((token) => token.data === currentDeviceToken);

    if (!pushTokenInfo) {
      await confirmDeviceToken();
      // shouldn't really happen because we confirmDeviceToken a lot in the app
      Sentry.captureMessage('pushToken not found', userState);
      setError('There was an issue retrieving your Push Notification Settings. Please reopen the app and try again.')
      return;
    }

    const settings = userState.notificationsPush;

    const connectRequests = 
    typeof settings?.connectRequests === 'boolean' ? settings?.connectRequests : true;

    const acceptedConnectRequests =
    typeof settings?.acceptedConnectRequests === 'boolean' ? settings?.acceptedConnectRequests : true;

    const directMessages = 
    typeof settings?.directMessages === 'boolean' ? settings?.directMessages : true;

    const groupDirectMessages =
    typeof settings?.groupDirectMessages === 'boolean' ? settings?.groupDirectMessages : true;

    const receiveAll = connectRequests && acceptedConnectRequests && directMessages && groupDirectMessages;
    setState({
      receiveAll,
      connectRequests,
      acceptedConnectRequests,
      directMessages,
      groupDirectMessages,
    });
  }


  async function onChange(name) {
    if (Notifications.IosAuthorizationStatus[currentPermissions.ios.status] === 'NOT_DETERMINED') await onAskPermission();
    else if (!currentPermissions.granted) RN.Linking.openURL(`App-Prefs:NOTIFICATIONS_ID&path=${config.BUNDLE_ID}`);
    else if (currentPermissions.granted) {
      setState((previousState) => {
        let nextState = {...previousState};
        nextState[name] = !previousState[name];

        if (nextState.receiveAll === true) {
          nextState = {
            receiveAll: true,
            connectRequests: true,
            acceptedConnectRequests: true,
            directMessages: true,
            groupDirectMessages: true,
          };
        }

        return nextState;
      });
    }
    setIsLoading(false);
  }

  async function onAskPermission() {
    const opts = { ios: { allowAlert: true, allowBadge: true, allowSound: true, allowAnnouncements: true } };
    const resAction = await Notifications.requestPermissionsAsync(opts);
    if (resAction.granted) {
      await confirmDeviceToken(userState);
      setState(() => {
        let nextState = {
          receiveAll: true,
          connectRequests: true,
          acceptedConnectRequests: true,
          directMessages: true,
          groupDirectMessages: true,
        };

        return nextState;
      });
    }
  }

  async function saveState() {
    if (!state || Object.keys(state).length === 0) {return;}

    const currentDeviceToken = await getCurrentDeviceToken();

    const pushTokens = R.clone(userState.pushTokens);
    const pushTokenInfo = pushTokens.find((token) => token.data === currentDeviceToken);

    if (!pushTokenInfo) {
      return;
    }

    if (!userState.notificationsPush) {
      userState.notificationsPush = {};
    }

    userState.notificationsPush.connectRequests = state.connectRequests;
    userState.notificationsPush.acceptedConnectRequests = state.acceptedConnectRequests;
    userState.notificationsPush.directMessages = state.directMessages;
    userState.notificationsPush.groupDirectMessages = state.groupDirectMessages;

    if (!R.equals(pushTokens, userState.pushTokens)) {
      try {
        const nextUserState = await f.patch('users', userState.id, {pushTokens});
        setUserState(nextUserState);
      } catch (err) {
        setError('There was an error updating your notifications. Please try again later.')
        Sentry.captureException(err);
      }
    }
  }

  async function getCurrentDeviceToken() {
    const isEmulator = await DeviceInfo.isEmulator();
    if (isEmulator) {
      return 'testToken';
    }
    const {data} = await Notifications.getDevicePushTokenAsync();
    return data;
  }

}



function BinarySetting(props) {
  const { displayName, value, onValueChange, disabled } = props;

  return (
    <S.BinarySettingContainer>
      <T.C color={disabled && '#999796'}>{displayName}</T.C>

      <Switch
        trackColor={{ false: '#F8F4F1', true: '#F8F4F1' }}
        thumbColor={value ? '#06BDB6' : '#ECDCD0'}
        ios_backgroundColor="#FFF"
        onValueChange={onValueChange}
        value={value}
        disabled={disabled}
      />
    </S.BinarySettingContainer>
  );
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.Section = styled.View`
  background: ${p => p.theme.bg.card};
  padding: 10px 15px;
  margin-top: 20px;
`;

S.ErrorSection = styled.View`
  padding: 10px 15px;
`;


S.BinarySettingContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;
