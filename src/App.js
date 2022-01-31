import React from 'react';
import * as Recoil from 'recoil';
import RN, { StatusBar } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { StreamChat } from 'stream-chat';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import codePush from 'react-native-code-push';
import * as Notifications from 'expo-notifications';

import config from '../config';
import * as c from './constants';
import * as H from './utils/hooks';
import * as A from './atoms';
import * as f from './utils/firebase';
import * as Theme from './components/Theme';
import StackNavigator from './views/_index';
import AsyncAtoms from './components/AsyncAtoms';
import Notification from './components/Notification';
import Upgrade from './components/Upgrade';



export function SubAppCheckBelow() {

  const navRef = React.useRef();
  const routeRef = React.useRef();
  const isReadyRef = React.useRef();
  const currScheme = RN.useColorScheme();
  const appState = H.useAppState();
  const [isLoading, setIsLoading] = React.useState(true);
  const userState = Recoil.useRecoilValue(A.userState);
  React.useEffect(() => {onConnect();}, [userState, appState]);
  React.useEffect(() => {checkDeviceToken();}, [userState, appState]);

  const isDark = (currScheme === 'dark');
  const currTheme = isDark ? Theme.dark : Theme.light;
  const currBar = isDark ? 'light-content' : 'dark-content';

  return (
    <ThemeProvider theme={currTheme}>
      <Upgrade />
      <StatusBar barStyle={currBar} />
      <AsyncAtoms setIsLoading={setIsLoading} />
      <NavigationContainer {...getNavProps()}>
        <Notification {...getSubProps()} />
        {!isLoading && <StackNavigator />}
      </NavigationContainer>
    </ThemeProvider>
  );


  async function onConnect() {
    if (!userState?.id)  return;
    const client = StreamChat.getInstance(config.STREAM_PUBLIC);
    const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
    if (appState === 'inactive' && client._user)  return await client.disconnectUser();
    if (appState === 'active' && !client._user)  return await client.connectUser({id: userState.id}, token);

  }


  async function checkDeviceToken() {
    if (!userState?.id)  return;
    try {
      const settings = await Notifications.getPermissionsAsync();
      if (
        [
          Notifications.IosAuthorizationStatus.PROVISIONAL ||
          Notifications.IosAuthorizationStatus.AUTHORIZED,
        ].includes(settings.ios?.status) ||
        settings.granted
      ) {
        const { data, type } = await Notifications.getDevicePushTokenAsync();
        const updateUser = {
          update: { name: `projects/allbright-496e8/databases/(default)/documents/users/${userState.id}` },
          updateMask: { fieldPaths: [] },
          currentDocument: { exists: true },
          updateTransforms: [{
            fieldPath: 'pushTokens',
            appendMissingElements: {
              values: [{
                mapValue: {
                  fields: {
                    data: { stringValue: data },
                    type: { stringValue: type },
                  },
                },
              }],
            },
          }],
        };
        await f.commit([updateUser]);
      }
    } catch (err) {
      console.log(err);
    }
  }


  function getNavProps() {

    return {
      ref: navRef,
      onReady: onReady,
      theme: isDark ? Theme.NavDark : Theme.NavLight,
      onStateChange: onStateChange,
 };
}


  function onReady() {
    isReadyRef.current = true;
    routeRef.current = navRef?.current?.getCurrentRoute()?.name;
}


  async function onStateChange() {

    // const prevName = routeRef.current;
    const currName = navRef?.current?.getCurrentRoute()?.name;
    // if (prevName !== currName) console.log('currName:', currName);
    routeRef.current = currName;
}


  function getSubProps() {

    return {
      navRef: navRef,
      isReadyRef: isReadyRef,
    };
  }
}

const App = () => {

  return (
    <Recoil.RecoilRoot>
      <SubAppCheckBelow />
    </Recoil.RecoilRoot>
  );
};

export default codePush(App);
