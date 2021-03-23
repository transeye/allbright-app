/**
 *
 *
 *
 *
 */
import 'react-native-gesture-handler';
import React from 'react';
import { AppRegistry, View } from 'react-native';
import globals from './globals';
import { name as appName } from './app.json';
import App from './src/App';
// import App from './stories/_index';


/**
 *
 *
 *
 */
function Test() {

  return (
    <View style={{
      flex: 1,
      backgroundColor: 'rgb(150, 250, 0)'
    }} />
  );
}


/**
 *
 *
 *
 */
AppRegistry.registerComponent(appName, () => App);
