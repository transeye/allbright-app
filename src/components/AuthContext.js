import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';


/**
 *
 *
 *
 */
const KEY = '@AUTH_INFO';


/**
 *
 *
 *
 */
const Context = React.createContext({});


/**
 *
 *
 *
 */
function Provider(props) {

  const [ info, setInfo ] = React.useState(false);
  React.useEffect(() => { onMountUpdate(); }, []);
  if (info === false) return null;
  const value = { info, onLogin, onRegister, onLogout };

  return (
    <Context.Provider value={value}>
      {props.children}
    </Context.Provider>
  );

  /**
   *
   *
   *
   */
  async function onMountUpdate() {

    const maybeInfo = await AsyncStorage.getItem(KEY);
    if (!maybeInfo) return setInfo(undefined);
    setInfo(JSON.parse(maybeInfo));
  }

  /**
   *
   *
   *
   */
  async function onLogin(data) {

    await AsyncStorage.setItem(KEY, JSON.stringify(data));
    setInfo(data);
  }

  /**
   *
   *
   *
   */
  async function onRegister() {

    const data = { USER: { name: 'Foo Bar' } };
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
    setInfo(data);
  }

  /**
   *
   *
   *
   */
  async function onLogout() {

    await AsyncStorage.clear();
    return setInfo(undefined);
  }
}


/**
 *
 *
 *
 */
export {
  Context,
  Provider
};
