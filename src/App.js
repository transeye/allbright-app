import React from 'react';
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
 */
export default function App() {

  const navRef = React.useRef();
  const isReadyRef = React.useRef();
  const currScheme = useColorScheme();
  const isDark = (currScheme === 'dark');
  const currTheme = isDark ? Theme.dark : Theme.light;
  const currBar = isDark ? 'light-content' : 'dark-content';

  return (
    <ThemeProvider theme={currTheme}>
      <StatusBar barStyle={currBar} />
      <AuthContext.Provider>
        <NavigationContainer {...getNavProps()}>
          <Notification {...getSubProps()} />
          <StackNavigator />
        </NavigationContainer>
      </AuthContext.Provider>
    </ThemeProvider>
  );

  /**
   *
   *
   *
   */
  function getNavProps() {

    return {
      ref: navRef,
      onReady: () => { isReadyRef.current = true; },
      theme: isDark ? Theme.NavDark : Theme.NavLight,
    };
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
