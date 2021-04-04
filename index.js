/**
 *
 *
 *
 *
 */
import 'react-native-gesture-handler';
import React from 'react';
import * as Recoil from 'recoil';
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
function SuperApp() {

  return (
    <Recoil.RecoilRoot>
      <App />
    </Recoil.RecoilRoot>
  );
}


/**
 *
 *
 *
 */
AppRegistry.registerComponent(appName, () => SuperApp);
