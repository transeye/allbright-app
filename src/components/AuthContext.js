import React from 'react';
import RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as c from '../constants';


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
  const [ isFinish, setIsFinish ] = React.useState(false);
  // React.useEffect(() => { onMountUpdate(); }, []);
  if (info === false) return null;
  const value = { info, setInfo, isFinish, setIsFinish };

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

    const maybeInfo = await AsyncStorage.getItem(c.AUTH_INFO);
    const maybeFinish = await AsyncStorage.getItem(c.IS_ONBOARDING_FINISH);

    /**
     *  If there are no user info or no JWT session,
     *  make sure everything is cleared for a new session.
     *
     */
    if (!maybeInfo) {
      await AsyncStorage.clear();
      return RN.unstable_batchedUpdates(() => {
        setIsFinish(false);
        setInfo(undefined);
      });
    }

    RN.unstable_batchedUpdates(() => {
      const currInfo = JSON.parse(maybeInfo);
      const currFinish = JSON.parse(maybeFinish);
      setIsFinish(currFinish); setInfo(currInfo);
    });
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
