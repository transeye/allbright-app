import React from 'react';
import { SafeAreaView, Appearance, StatusBar } from 'react-native';
import styled from 'styled-components/native';
import * as Notifications from 'expo-notifications';
import * as Nav from '@react-navigation/native';

import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';

/**
 *
 *
 *  Resources:
 *  - https://docs.expo.io/push-notifications/receiving-notifications
 *  - https://github.com/expo/expo/tree/master/packages/expo-notifications
 *  - https://docs.expo.io/push-notifications/sending-notifications-custom
 *  - https://github.com/expo/fyi/blob/master/sendNotificationToAPNS.js
 */
export default function Test(props) {

  const navigation = Nav.useNavigation();
  const [ checkInfo, setCheckInfo ] = React.useState();
  const [ askInfo, setAskInfo ] = React.useState();
  const [ deviceToken, setDeviceToken ] = React.useState();
  const [ expoToken, setExpoToken ] = React.useState();
  const [ schedule, setSchedule ] = React.useState();
  const [ colorScheme, setColorScheme ] = React.useState();

  return (
    <S.Container>
      <BasicHeader name={'Test'} />
      <S.ScrollView showsVerticalScrollIndicator={false}>
        <Button name={'Navigate'} onPress={onNavigate} />
        <U.Space height={20} />
        <U.Box isOpen={!!checkInfo} onClose={() => setCheckInfo()}>
          {checkInfo && <S.TextArea value={JSON.stringify(checkInfo, null, 2)} />}
          <Button name={'Check Permission'} onPress={onCheckPermission} />
        </U.Box>
        <U.Box isOpen={!!askInfo} onClose={() => setAskInfo()}>
          {askInfo && <S.TextArea value={JSON.stringify(askInfo, null, 2)} />}
          <Button name={'Ask Permission'} onPress={onAskPermission} />
        </U.Box>
        <U.Box isOpen={!!deviceToken} onClose={() => setDeviceToken()}>
          {deviceToken && <S.TextArea value={JSON.stringify(deviceToken, null, 2)} />}
          <Button name={'Get Device Token'} onPress={onGetDevicePushTokenAsync} />
        </U.Box>
        <U.Box isOpen={!!expoToken} onClose={() => setExpoToken()}>
          {expoToken && <S.TextArea value={JSON.stringify(expoToken, null, 2)} />}
          <Button name={'Get Expo Token'} onPress={onGetExpoPushTokenAsync} />
        </U.Box>
        <U.Box isOpen={!!schedule} onClose={() => setSchedule()}>
          {schedule && <S.TextArea value={JSON.stringify(schedule, null, 2)} />}
          <Button name={'Get Schedule'} onPress={onGetScheduleAsync} />
        </U.Box>
        <Button name={'Schedule'} onPress={onSchedule} />
        <U.Space height={20} />
        <U.Box isOpen={!!colorScheme} onClose={() => setColorScheme()}>
          {colorScheme && <S.TextArea value={JSON.stringify(colorScheme, null, 2)} />}
          <Button name={'Get Color Scheme'} onPress={onGetColorScheme} />
        </U.Box>
        <U.Space height={100} />
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onGetColorScheme() {
    const currScheme = Appearance.getColorScheme();
    setColorScheme(currScheme);
  }

  /**
   *
   *
   *
   */
  function onNavigate() {
    navigation.navigate('Events', { screen: 'On-demand'});
  }

  /**
   *
   *
   *
   */
  async function onSchedule() {
    const content = { title: 'Time\'s up!', body: 'Change sides!', sound: 'default' };
    const trigger = { seconds: 10 };
    Notifications.scheduleNotificationAsync({ content, trigger });
  }

  /**
   *
   *
   *
   */
  async function onCheckPermission() {
    const data = await Notifications.getPermissionsAsync();
    setCheckInfo(data);
  }

  /**
   *
   *
   *
   */
  async function onAskPermission() {
    const opts = { ios: { allowAlert: true, allowBadge: true, allowSound: true, allowAnnouncements: true } };
    const data = await Notifications.requestPermissionsAsync(opts);
    setAskInfo(data);
  }

  /**
   *
   *
   *
   */
  async function onGetDevicePushTokenAsync() {
    const data = await Notifications.getDevicePushTokenAsync();
    setDeviceToken(data);
  }

  /**
   *
   *
   *
   */
  async function onGetExpoPushTokenAsync() {
    const data = await Notifications.getExpoPushTokenAsync();
    setExpoToken(data);
  }

  /**
   *
   *
   *
   */
  async function onGetScheduleAsync() {
    const data = await Notifications.getAllScheduledNotificationsAsync();
    setSchedule(data);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView`
  flex: 1;
  padding: 20px 15px 0px 15px;
`;

S.InnerContainer = styled.View`
  position: relative;
  border-width: 1px;
  border-color: rgb(200, 200, 200);
`;

S.TextArea = styled.TextInput.attrs(() => ({
  editable: false,
  multiline: true,
}))`
  min-height: 150px;
  width: 100%;
  border-radius: 10px;
  background: rgb(239, 234, 231);
  margin-bottom: 20px;
  padding: 10px;
  font-size: 10px;
  color: rgb(100, 100, 100);
`;
