/**
 *
 *
 *
 */
'use strict';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as stream from 'getstream';
import { StreamChat } from 'stream-chat';
import config from '../../config';
import * as c from '../constants';


/**
 *
 *
 *
 */



/**
 *
 *
 *
 */
export const connect = async () => {

  const accessToken = await AsyncStorage.getItem(c.FEED_TOKEN);
  return stream.connect(config.STREAM_PUBLIC, accessToken, config.STREAM_APP_ID);
};


/**
 *
 *
 *
 */
export const getChannels = async () => {

  
};
