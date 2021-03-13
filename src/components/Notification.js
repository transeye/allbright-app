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
 *
 *
 *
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
