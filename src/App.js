/**
 *
 *
 *
 */
import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StackNavigator from './views/_index';
import * as AuthContext from './components/AuthContext';


/**
 *
 *
 *
 */
export default function() {

  return (
    <AuthContext.Provider>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" />
        <StackNavigator />
      </NavigationContainer>
    </AuthContext.Provider>
  );
};
