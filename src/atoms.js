import * as Recoil from 'recoil';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as R from 'ramda';

import * as c from './constants';



export const userState = Recoil.atom({
  key: 'userState',
  default: undefined,
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.USER_INFO);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.USER_INFO, txtValue);
  })],
});



export const isBoarding = Recoil.atom({
  key: 'isBoarding',
  default: false,
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.IS_BOARDING);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.IS_BOARDING, txtValue);
  })],
});



export const connIds = Recoil.atom({
  key: 'connectionsIds',
  default: {},
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.CONNECTIONS_IDS);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.CONNECTIONS_IDS, txtValue);
  })],
});

export const mentorshipList = Recoil.atom({
  key: 'mentorshipList',
  default: {},
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.MENTORSHIP_LIST);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.MENTORSHIP_LIST, txtValue);
  })],
});

export const notifications = Recoil.atom({
  key: 'notifications',
  default: {},
});


export const bookmarks = Recoil.atom({
  key: 'bookmarks',
  default: [],
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.BOOK_MARKS);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.BOOK_MARKS, txtValue);
  })],
});

export const startedCourses = Recoil.atom({
  key: 'startedCourses',
  default: [],
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.STARTED_COURSES);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.STARTED_COURSES, txtValue);
  })],
});

export const onActivityWithId = R.memoizeWith(R.identity, id => Recoil.atom({
  key: `activity:${id}`,
  default: undefined,
}));

export const dynamicContent = Recoil.atom({
  key: 'dynamicContent',
  default: [],
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.CACHE_DYNAMIC_CONTENT);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.CACHE_DYNAMIC_CONTENT, txtValue);
  })],
});

export const landingBanner = Recoil.atom({
  key: 'landingBanner',
  default: {},
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.CACHE_LANDING_BANNER);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.CACHE_LANDING_BANNER, txtValue);
  })],
});