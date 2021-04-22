/**
 *
 *
 *
 *
 */
import 'react-native-gesture-handler';
import React from 'react';
import { AppRegistry, LogBox } from 'react-native';
import globals from './globals';
import { name as appName } from './app.json';
import App from './src/App';
// import App from './stories/_index';


/**
 *
 *
 *
 */
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Constants.manifest is null because the embedded',
]);


/**
 *
 *
 *
 */
AppRegistry.registerComponent(appName, () => App);
