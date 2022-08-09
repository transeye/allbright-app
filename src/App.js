import React from 'react';
import * as Sentry from '@sentry/react-native';
import * as Recoil from 'recoil';
import RN, { StatusBar, Linking } from 'react-native';

import { ThemeProvider } from 'styled-components/native';
import { StreamChat } from 'stream-chat';
import { NavigationContainer, CommonActions, getStateFromPath } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import codePush from 'react-native-code-push';
import * as Notifications from 'expo-notifications';
import { Settings, AppEventsLogger } from 'react-native-fbsdk-next';

import config from '../config';
import * as c from './constants';
import * as H from './utils/hooks';
import * as A from './atoms';
import * as f from './utils/firebase';
import * as Theme from './components/Theme';
import StackNavigator, { linkingConfig } from './views/_index';
import AsyncAtoms from './components/AsyncAtoms';
import Notification from './components/Notification';
import Upgrade from './components/Upgrade';
import confirmDeviceToken from './utils/confirmDeviceToken';
import OfflineMessage from './components/OfflineMessage';




export function SubAppCheckBelow() {

  const navRef = React.useRef();
  const routeRef = React.useRef();
  const isReadyRef = React.useRef();
  const currScheme = RN.useColorScheme();
  const appState = H.useAppState();
  const [isLoading, setIsLoading] = React.useState(true);
  const userState = Recoil.useRecoilValue(A.userState);
  const [initialRouteState, setInitialRouteState] = React.useState();
  const [initialUrlFromPushNotification, setInitialUrlFromPushNotification] = React.useState();

  React.useEffect(() => {
    if (userState && initialRouteState) {
      initialRouteState.routes.unshift({ name: 'TabNavigator'});
      navRef.current?.dispatch(CommonActions.reset(initialRouteState));
      setInitialRouteState(undefined);
    }
  }, [userState, initialRouteState]);


  // This deals with the app being opened by a push notification tap - #1/3
  React.useEffect(() => {
    const notificationResponseReceivedSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      const url = response?.notification?.request?.trigger?.payload?.aps?.alert?.url || '';
      setInitialUrlFromPushNotification(url);
    });
    return () => notificationResponseReceivedSubscription.remove();
  }, [userState]);

  React.useEffect(() => {onConnect();}, [userState, appState]);
  React.useEffect(() => {checkDeviceToken();}, [userState, appState]);

  const isDark = (currScheme === 'dark');
  const currTheme = isDark ? Theme.dark : Theme.light;
  const currBar = isDark ? 'light-content' : 'dark-content';

  return (
    <ThemeProvider theme={currTheme}>
      <OfflineMessage />
      <Upgrade />
      <StatusBar barStyle={currBar} />
      <AsyncAtoms setIsLoading={setIsLoading} />
      <NavigationContainer {...getNavProps()}>
        <Notification {...getSubProps()} />
        {!isLoading && <StackNavigator />}
      </NavigationContainer>
    </ThemeProvider>
  );



  async function onConnect() {
    if (!userState?.id)  {return;}
    Settings.initializeSDK();
    AppEventsLogger.logPurchase(15, 'USD', { param: 'value' });
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    if (appState === 'inactive' && client._user)  {return await client.disconnectUser();}
    if (appState === 'active' && !client._user)  {return await client.connectUser({id: userState.id}, token);}

  }


  async function checkDeviceToken() {
    if (!userState?.id)  {return;}
    try {
      const settings = await Notifications.getPermissionsAsync();
      if (
        [
          Notifications.IosAuthorizationStatus.PROVISIONAL ||
          Notifications.IosAuthorizationStatus.AUTHORIZED,
        ].includes(settings.ios?.status) ||
        settings.granted
      ) {
        await confirmDeviceToken(userState);
      }
    } catch (err) {
      console.log(err);
    }
  }


  function getNavProps() {
    const linking = {
      prefixes: config.UNIVERSAL_LINKING_PREFIXES,
      config: linkingConfig,
      getStateFromPath: (path) => {
        const routeState = getStateFromPath(path.replace(/^\/en-(au|gb|us)/, ''), linkingConfig);

        // This deals with the app being opened by a push notification tap - #3/3
        if (initialUrlFromPushNotification) {
          setInitialUrlFromPushNotification(null);
          setInitialRouteState(routeState);
        }

        return routeState;
      },
      async getInitialURL() {
        let url = await Linking.getInitialURL();
        console.debug('URL', url);

        if (url) {
          const parsedURL = new URL(url);
          const asPath = parsedURL.pathname + parsedURL.search;
          const path = asPath.replace(/^\/en-(au|gb|us)/, '');
          console.debug('incoming path', path);
          const routeState = getStateFromPath(path, linkingConfig);
          console.debug(
            'route state from path: ',
            JSON.stringify(routeState, null, 4),
          );
          if (routeState) {setInitialRouteState(routeState);}
        }

        return url;
      },
      subscribe(listener) {

        // This deals with the app being opened by a push notification tap - #2/3
        if (initialUrlFromPushNotification) {
          console.info('Initial URL from Push Notification: ', initialUrlFromPushNotification);
          Sentry.captureMessage('Initial URL from Push Notification');
          listener(initialUrlFromPushNotification);
        }

        const onReceiveURL = ({url}) => {
          console.info('Linking URL Event Listener: ', url);
          Sentry.captureMessage('Universal Linking URL');
          listener(url);
        };
         // This deals with the app being opened by a universal link (deeplinking) click
         Linking.addEventListener('url', onReceiveURL);

         // This listens and deals with push notifications when the app is already opened
        const notficationReceivedSubscription = Notifications.addNotificationResponseReceivedListener(response => {
          console.info('Notification Response Received Listener: ', JSON.stringify(response, null, 4));
          Sentry.captureMessage('Notification Response Received Listener');
          const url = response?.notification?.request?.trigger?.payload?.aps?.alert?.url || '';
          console.info('Notification Response Received Listener URL:', url)
          listener(url)
        });

        return () => {
          Linking.removeEventListener('url', onReceiveURL);
          notficationReceivedSubscription.remove();
        };
      },
    };

    return {
      ref: navRef,
      onReady: onReady,
      theme: isDark ? Theme.NavDark : Theme.NavLight,
      onStateChange: onStateChange,
      linking,
 };
}


  function onReady() {
    isReadyRef.current = true;
    routeRef.current = navRef?.current?.getCurrentRoute()?.name;
}


  async function onStateChange() {

    // const prevName = routeRef.current;
    const currName = navRef?.current?.getCurrentRoute()?.name;
    // if (prevName !== currName) console.log('currName:', currName);
    routeRef.current = currName;
}


  function getSubProps() {

    return {
      navRef: navRef,
      isReadyRef: isReadyRef,
    };
  }
}

const App = () => {

  return (
    <Recoil.RecoilRoot>
      <SubAppCheckBelow />
    </Recoil.RecoilRoot>
  );
};

export default codePush(App);
