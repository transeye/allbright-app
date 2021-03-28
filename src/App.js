import React from 'react';
import * as Recoil from 'recoil';
import { StatusBar, useColorScheme } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  const isDark = (currScheme === 'dark');
  const currTheme = isDark ? Theme.dark : Theme.light;
  const currBar = isDark ? 'light-content' : 'dark-content';

  return (
    <Recoil.RecoilRoot>
      <ThemeProvider theme={currTheme}>
        <StatusBar barStyle={currBar} />
        <AuthContext.Provider>
          <NavigationContainer {...getNavProps()}>
            <Notification {...getSubProps()} />
            <StackNavigator />
          </NavigationContainer>
        </AuthContext.Provider>
      </ThemeProvider>
    </Recoil.RecoilRoot>
  );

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
