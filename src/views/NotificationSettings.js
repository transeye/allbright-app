import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Switch, View } from 'react-native';
import * as Sentry from '@sentry/react-native';
import * as Notifications from 'expo-notifications';
import * as R from 'ramda';

import config from '../../config';
import * as Atoms from '../atoms';
import * as f from '../utils/firebase';
import * as H from '../utils/hooks';
import * as I from '../components/Icons';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import notificationTypes from '../utils/notifications';
import confirmDeviceToken from '../utils/confirmDeviceToken';

export default function NotificationSettings() {
  const [userState, setUserState] = Recoil.useRecoilState(Atoms.userState);

  const [notificationsPush, setNotificationsPush] = React.useState(userState.notificationsPush);
  const [notificationsEmail, setNotificationsEmail] = React.useState(userState.notificationsEmail);
  const [isLoading, setIsLoading] = React.useState(true);
  const [ currentPermissions, setCurrentPermissions ] = React.useState();
  const [ error, setError ] = React.useState('');
  const appState = H.useAppState();

  React.useEffect(() => { getNotificationStatus(); }, [appState]);
  React.useEffect(() => { initialise(); }, []);
  React.useEffect(() => { saveState(); }, [notificationsPush, notificationsEmail]);

  return (
    <S.Container>
      {isLoading ? (
        <>
          <U.Space height={40} />
          <ActivityIndicator size={'large'} />
        </>
      ) : (
        <>
          {notificationsPush && (
            <S.Section>
              <T.CL weight={'bold'} >Activity notifications</T.CL>
              {notificationTypes.map(getNotification)}
              <U.Space height={20} />
              <T.CL weight={'bold'} >Marketing communications</T.CL>
              <S.BinarySettingContainer>
                <T.CM>Marketing emails</T.CM>
                <U.Space width={10} />
                <Switch
                  trackColor={{ false: '#F8F4F1', true: '#F8F4F1' }}
                  thumbColor={notificationsEmail?.marketing ? '#06BDB6' : '#ECDCD0'}
                  ios_backgroundColor="#FFF"
                  onValueChange={() => handleEmailNotificationSettingChange('marketing')}
                  value={notificationsEmail?.marketing}
                />
              </S.BinarySettingContainer>

              <S.BinarySettingContainer>
                <T.CM>Third party emails</T.CM>
                <U.Space width={10} />
                <Switch
                  trackColor={{ false: '#F8F4F1', true: '#F8F4F1' }}
                  thumbColor={notificationsEmail?.thirdParty ? '#06BDB6' : '#ECDCD0'}
                  ios_backgroundColor="#FFF"
                  onValueChange={() => handleEmailNotificationSettingChange('thirdParty')}
                  value={notificationsEmail?.thirdParty}
                />
              </S.BinarySettingContainer>
            </S.Section>
          )}
          <S.ErrorSection>
            <T.CM colour="red">{error}</T.CM>
          </S.ErrorSection>
        </>
      )}
    </S.Container>
  );

  function getNotification(notification){

    return (
      <View key={notification.key}>
        <BinarySetting
          displayName={notification.name}
          emailValue={notificationsEmail[notification.key]}
          pushValue={notificationsPush[notification.key]}
          onEmailValueChange={() => handleEmailNotificationSettingChange(notification.key)}
          onPushValueChange={() => handlePushNotificationSettingChange(notification.key)}
        />
        <U.Space height={20} />
        <U.Line height={1} />
      </View>
    );
  }

  async function getNotificationStatus(){
    const currPerm = await Notifications.getPermissionsAsync();
    setCurrentPermissions(currPerm);
    return currPerm.granted;
  }

  async function initialise() {
    const granted = await getNotificationStatus();
    if (granted) {
      initialiseSettings('notificationsPush', setNotificationsPush);
    } else {
      setNotificationsPush({
        connectRequests: false,
        acceptedConnectRequests: false,
        directMessages: false,
        groupDirectMessages: false,
      });
    }
    initialiseSettings('notificationsEmail', setNotificationsEmail);
    setIsLoading(false);
  }

  function initialiseSettings(setting, set) {
    if (!userState?.[setting]) userState[setting] = {};
    if (!(Object.keys(userState?.[setting]).length === notificationTypes.length)) {
      const newNotifications = {};
      notificationTypes.forEach(element => {
        newNotifications[element.key] = userState[setting]?.[element.key] ?? true;
      });
      if (setting === 'notificationsEmail') {
        newNotifications.marketing = userState.notificationsEmail?.marketing ?? true;
        newNotifications.thirdParty = userState.notificationsEmail?.thirdParty ?? true;
      }
      set(newNotifications);
    }
  }


  async function handlePushNotificationSettingChange(name) {
    if (Notifications.IosAuthorizationStatus[currentPermissions.ios.status] === 'NOT_DETERMINED') await onAskPermission();
    else if (!currentPermissions.granted) RN.Linking.openURL(`App-Prefs:NOTIFICATIONS_ID&path=${config.BUNDLE_ID}`);
    else if (currentPermissions.granted) {
      setNotificationsPush((previousState) => {
        let nextState = {...previousState};
        nextState[name] = !previousState[name];

        return nextState;
      });
    }
    setIsLoading(false);
  }

  async function handleEmailNotificationSettingChange(name) {
    setNotificationsEmail((previousState) => {
      let nextState = {...previousState};
      nextState[name] = !previousState[name];
      return nextState;
    });
    setIsLoading(false);
  }

  async function onAskPermission() {
    const opts = { ios: { allowAlert: true, allowBadge: true, allowSound: true, allowAnnouncements: true } };
    const resAction = await Notifications.requestPermissionsAsync(opts);
    if (resAction.granted) {
      await confirmDeviceToken(userState);
      setNotificationsPush(() => {
        let nextState = {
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
    if (!notificationsPush || Object.keys(notificationsPush).length === 0) {return;}

    if (!R.equals(notificationsPush, userState.notificationsPush)) {
      try {
        const nextUserState = await f.patch('users', userState.id, {notificationsPush: notificationsPush});
        setUserState(nextUserState);
      } catch (err) {
        setError('There was an error updating your notifications. Please try again later.');
        Sentry.captureException(err);
      }
    }

    if (!R.equals(notificationsEmail, userState.notificationsEmail)) {
      try {
        const nextUserState = await f.patch('users', userState.id, {notificationsEmail: notificationsEmail});
        setUserState(nextUserState);
      } catch (err) {
        setError('There was an error updating your notifications. Please try again later.');
        Sentry.captureException(err);
      }
    }
  }

}

function BinarySetting(props) {
  const [ isDroppedDown, setIsDroppedDown ] = React.useState(false);
  const { displayName, emailValue, pushValue, onEmailValueChange, onPushValueChange, disabled } = props;
  const selectedType = emailValue && pushValue ? 'Email & Push' : (emailValue ? 'Email only' : (pushValue ? 'Push only' : 'None'));

  return (
  <>
    <S.BinarySettingContainer onPress={() => setIsDroppedDown(!isDroppedDown)}>
      <T.CM opacity={disabled ? '0.5' : '1'}>{displayName}</T.CM>
      <S.Right>
        <T.CS opacity={'0.5'}>{selectedType}</T.CS>
        <U.Space width={30} />
        <S.DropdownArrow isDroppedDown={isDroppedDown}>
          <I.ArrowDown size='22'/>
        </S.DropdownArrow>
      </S.Right>
    </S.BinarySettingContainer>

    <S.SettingsContainer isDroppedDown={isDroppedDown}>
      <T.CM>Email:</T.CM>
      <U.Space width={10} />
      <Switch
        trackColor={{ false: '#F8F4F1', true: '#F8F4F1' }}
        thumbColor={emailValue ? '#06BDB6' : '#ECDCD0'}
        ios_backgroundColor="#FFF"
        onValueChange={() => onEmailValueChange(emailValue)}
        value={emailValue}
        disabled={disabled}
      />
      <U.Space width={50} />
      <T.CM>Push:</T.CM>
      <U.Space width={10} />
      <Switch
        trackColor={{ false: '#F8F4F1', true: '#F8F4F1' }}
        thumbColor={pushValue ? '#06BDB6' : '#ECDCD0'}
        ios_backgroundColor="#FFF"
        onValueChange={() => onPushValueChange(pushValue)}
        value={pushValue}
        disabled={disabled}
      />
      </S.SettingsContainer>
    </>
  );
}

const S = {};

S.Container = styled.View``;

S.Section = styled.View`
  background: ${p => p.theme.bg.card};
  padding: 10px 15px;
`;

S.ErrorSection = styled.View`
  padding: 10px 15px;
`;


S.BinarySettingContainer = styled.TouchableOpacity`
  border-color: ${p => p.theme.bg.overlay};
  padding-top: 20px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;


S.DropdownArrow = styled.View`
  margin-right: 7px;
  ${p => p.isDroppedDown && `transform: rotate(180deg);`}
`;

S.SettingsContainer = styled.View`
  padding-top: 20px;
  display: ${p => p.isDroppedDown ? 'flex' : 'none'};
  flex-direction: row;
`;

S.Right = styled.View`
  flex-direction: row;
  justify-content: flex-end;
`;
