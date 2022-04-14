import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { SafeAreaView, Appearance, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Nav from '@react-navigation/native';

import config from '../../config';
import * as firebase from '../utils/firebase';
import * as c from '../constants';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';


/**
 *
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
  const userState = Recoil.useRecoilValue(A.userState);
  const [ checkInfo, setCheckInfo ] = React.useState();
  const [ askInfo, setAskInfo ] = React.useState();
  const [ deviceToken, setDeviceToken ] = React.useState();
  const [ expoToken, setExpoToken ] = React.useState();
  const [ schedule, setSchedule ] = React.useState();
  const [ colorScheme, setColorScheme ] = React.useState();
  const [ storageData, setStorageData ] = React.useState();
  const [ resFireStore, setResFireStore ] = React.useState();
  const [ pushNotificationResponse, setPushNotificationResponse ] = React.useState();

  React.useEffect(() => {
    const notificationResponseReceivedSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      setPushNotificationResponse(response);
    });
    return () => notificationResponseReceivedSubscription.remove();
  }, []);

  return (
    <S.Container>
      <BasicHeader name={'Test'} />
      <S.ScrollView showsVerticalScrollIndicator={false}>
        <Button name={'Navigate'} onPress={onNavigate} />
        <U.Space height={20} />
        <Button name={'Check Stripe'} onPress={onCheckStripe} />
        <U.Space height={20} />
        <U.Box isOpen={!!resFireStore} onClose={() => setResFireStore()}>
          {resFireStore && <S.TextArea value={JSON.stringify(resFireStore, null, 2)} />}
          <Button name={'Update Firestore'} onPress={onFireStore} />
        </U.Box>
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
        <U.Box isOpen={!!pushNotificationResponse}>
          {pushNotificationResponse && <S.TextArea value={JSON.stringify(pushNotificationResponse, null, 2)} />}
          <S.Text>Push Notification Response</S.Text>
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
        <U.Box isOpen={!!storageData} onClose={() => setStorageData()}>
          {storageData && <S.TextArea value={JSON.stringify(storageData, null, 2)} />}
          <Button name={'Get Storage Data'} onPress={onGetStorageData} />
        </U.Box>
        <Button name={'Set Storage Finish To False'} onPress={onFinishFalse} />
        <U.Space height={100} />
      </S.ScrollView>
    </S.Container>
  );


  function onGetColorScheme() {
    const currScheme = Appearance.getColorScheme();
    setColorScheme(currScheme);
  }


  function onNavigate() {
    navigation.navigate('Events', { screen: 'On-demand'});
  }


  async function onCheckStripe() {

    const currId = userState.stripeCustomerId;
    const CHECK_PAY = `${config.BASE_PATH}/api/stripe/subscription?stripe_id=${currId}&status=active`;
    console.log('CHECK_PAY', CHECK_PAY);
    const isPaid = await (await fetch(CHECK_PAY)).json();
    console.log('isPaid', isPaid);
  }


  async function onSchedule() {
    const content = { title: 'Time\'s up!', body: 'Change sides!', sound: 'default' };
    const trigger = { seconds: 10 };
    Notifications.scheduleNotificationAsync({ content, trigger });
  }


  async function onCheckPermission() {
    const data = await Notifications.getPermissionsAsync();
    setCheckInfo(data);
  }


  async function onAskPermission() {
    const opts = { ios: { allowAlert: true, allowBadge: true, allowSound: true, allowAnnouncements: true } };
    const data = await Notifications.requestPermissionsAsync(opts);
    setAskInfo(data);
  }


  async function onGetDevicePushTokenAsync() {
    const data = await Notifications.getDevicePushTokenAsync();
    setDeviceToken(data);
  }


  async function onGetExpoPushTokenAsync() {
    const data = await Notifications.getExpoPushTokenAsync();
    setExpoToken(data);
  }


  async function onGetScheduleAsync() {
    const data = await Notifications.getAllScheduledNotificationsAsync();
    setSchedule(data);
  }


  async function onGetStorageData() {

    const data = await AsyncStorage.getItem(c.USER_INFO);
    setStorageData(JSON.parse(data));
  }


  async function onFinishFalse() {
    await AsyncStorage.setItem(c.IS_ONBOARDING_FINISH, JSON.stringify(false));
  }


  async function onFireStore() {

    const data = {okok: 'boom', hello: ['one', 'two', 222]};
  }
}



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


S.Text = styled.Text``;
