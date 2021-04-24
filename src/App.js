import React from 'react';
import * as Recoil from 'recoil';
import RN, { StatusBar } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { StreamChat } from 'stream-chat';
import DeviceInfo from 'react-native-device-info';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as R from 'ramda';

import config from '../config';
import * as c from './constants';
import * as H from  './utils/hooks';
import * as Atoms from './atoms';
import * as Theme from './components/Theme';
import StackNavigator from './views/_index';
import * as AuthContext from './components/AuthContext';
import Notification from './components/Notification';


/**
 *
 *
 *
 *
 */
export function SubAppCheckBelow() {

  const navRef = React.useRef();
  const routeRef = React.useRef();
  const isReadyRef = React.useRef();
  const currScheme = RN.useColorScheme();
  const appState = H.useAppState();
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ userState, setUserState ] = Recoil.useRecoilState(Atoms.userState);
  const setIsBoarding = Recoil.useSetRecoilState(Atoms.isBoarding);
  React.useEffect(() => { onConnect(); }, [userState, appState]);
  React.useEffect(() => { onInit(); }, []);

  const isDark = (currScheme === 'dark');
  const currTheme = isDark ? Theme.dark : Theme.light;
  const currBar = isDark ? 'light-content' : 'dark-content';
  if (isLoading) return null;

  return (
    <ThemeProvider theme={currTheme}>
      <StatusBar barStyle={currBar} />
      <NavigationContainer {...getNavProps()}>
        <Notification {...getSubProps()} />
        <StackNavigator />
      </NavigationContainer>
    </ThemeProvider>
  );

  /**
   *
   *
   *
   */
  async function onInit() {

    const maybeUser = await AsyncStorage.getItem(c.USER_INFO);
    const maybeIsBoarding = await AsyncStorage.getItem(c.IS_BOARDING);
    RN.unstable_batchedUpdates(() => {
      // console.log(`JSON.parse(maybeIsBoarding)`, JSON.parse(maybeIsBoarding));
      // console.log(`JSON.parse(maybeUser)`, JSON.parse(maybeUser));
      if (maybeUser && !R.isEmpty(JSON.parse(maybeUser))) setUserState(JSON.parse(maybeUser));
      if (maybeIsBoarding) setIsBoarding(JSON.parse(maybeIsBoarding));
      setTimeout(() => { setIsLoading(false); }, 0);
    });
  }

  /**
   *
   *
   *
   */
  async function onConnect() {

    if (!userState) return;
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    if (appState === 'inactive' && client._user) return await client.disconnectUser();
    if (appState === 'active' && !client._user) return await client.connectUser({id: userState.id}, token);
  }

  /**
   *
   *
   *
   */
  function getNavProps() {

    return {
      ref: navRef,
      onReady: onReady,
      theme: isDark ? Theme.NavDark : Theme.NavLight,
      onStateChange: onStateChange,
    };
  }

  /**
   *
   *
   *
   */
  function onReady() {
    isReadyRef.current = true;
    routeRef.current = navRef.current.getCurrentRoute().name;
  }

  /**
   *
   *
   *
   */
  async function onStateChange() {

    const prevName = routeRef.current;
    const currName = navRef.current.getCurrentRoute().name;
    // if (prevName !== currName) console.log('currName:', currName);
    routeRef.current = currName;
  }

  /**
   *
   *
   *
   */
  function getSubProps() {

    return {
      navRef: navRef,
      isReadyRef: isReadyRef,
    };
  }
};


/**
 *
 *
 *
 */
export default function App() {

  return (
    <Recoil.RecoilRoot>
      <SubAppCheckBelow />
    </Recoil.RecoilRoot>
  );
}
