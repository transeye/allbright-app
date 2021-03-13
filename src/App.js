/**
 *
 *
 *
 */
import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StackNavigator from './views/_index';
import * as AuthContext from './components/AuthContext';
import Notification from './components/Notification';


/**
 *
 *
 *
 */
const CurrTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'rgb(249, 244, 241)'
  }
};


/**
 *
 *
 *
 */
export default function App() {

  const navRef = React.useRef();
  const isReadyRef = React.useRef();

  return (
    <React.Fragment>
      <StatusBar barStyle="dark-content" />
      <AuthContext.Provider>
        <NavigationContainer {...getNavProps()}>
          <Notification {...getSubProps()} />
          <StackNavigator />
        </NavigationContainer>
      </AuthContext.Provider>
    </React.Fragment>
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
      theme: CurrTheme,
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
