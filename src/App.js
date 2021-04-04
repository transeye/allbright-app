import React from 'react';
import * as Recoil from 'recoil';
import RN, { StatusBar, useColorScheme } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import * as c from './constants';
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
export default function App() {

  const navRef = React.useRef();
  const routeRef = React.useRef();
  const isReadyRef = React.useRef();
  const currScheme = useColorScheme();
  const [ isLoading, setIsLoading ] = React.useState(true);
  const setUserState = Recoil.useSetRecoilState(Atoms.userState);
  const setIsBoarding = Recoil.useSetRecoilState(Atoms.isBoarding);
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
      console.log(`JSON.parse(maybeUser)`, JSON.parse(maybeUser));
      if (maybeUser) setUserState(JSON.parse(maybeUser));
      if (maybeIsBoarding) setIsBoarding(JSON.parse(maybeIsBoarding));
      setTimeout(() => { setIsLoading(false); }, 0);
    });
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
