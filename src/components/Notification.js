import React from 'react';
import styled from 'styled-components/native';
import * as Nav from '@react-navigation/native';
import * as Notifications from 'expo-notifications';

import * as AuthContext from './AuthContext';


/**
 *
 *
 *
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});


/**
 *  Notification
 *
 *
 *  Resources:
 *  - https://docs.expo.io/push-notifications/receiving-notifications
 *  - https://github.com/expo/expo/tree/master/packages/expo-notifications
 *  - https://docs.expo.io/push-notifications/sending-notifications-custom
 *  - https://github.com/expo/fyi/blob/master/sendNotificationToAPNS.js
 *  - https://developer.apple.com/library/archive/documentation/NetworkingInternet/Conceptual/RemoteNotificationsPG/APNSOverview.html#//apple_ref/doc/uid/TP40008194-CH8-SW1
 */
export default function Notification(props) {

  const auth = React.useContext(AuthContext.Context);
  React.useEffect(onReadyMount, [props.isReadyRef]);

  return null;

  /**
   *
   *
   *
   */
  function onReadyMount() {

    // console.log(`props.navRef.current`, props.navRef.current);
    // if (!props.isReadyRef.current) return;
    // props.navRef.current.navigate('Events', { screen: 'On-demand'});

    Notifications.addNotificationReceivedListener(onReceive);
    Notifications.addNotificationResponseReceivedListener(onResponse);
    console.log(`Notifications`, Notifications);

    /**
     *
     *
     *
     */
    function onReceive(...args) {
      console.log(`onReceive:args`, args);
    }

    /**
     *
     *
     *
     */
    function onResponse(...args) {
      console.log(`onResponse:args`, args);
    }
  }
}
