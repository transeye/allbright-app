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


/**
 *
 *
 *
 */
const CurrTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'rgb(219, 214, 211)'
  }
};


/**
 *
 *
 *
 */
export default function() {

  return (
    <AuthContext.Provider>
      <NavigationContainer theme={CurrTheme}>
        <StackNavigator />
      </NavigationContainer>
    </AuthContext.Provider>
  );
};
