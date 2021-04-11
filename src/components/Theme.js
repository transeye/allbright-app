/**
 *
 *
 *  Resources:
 *  - https://styled-components.com/docs/api#themeprovider
 */
'use strict';


import { DefaultTheme } from '@react-navigation/native';


/**
 *
 *
 *
 */
export const dark = {
  bg: {
    zero: 'rgb(24, 26, 27)',
    primo: 'rgb(36, 38, 39)',
    due: 'rgb(58, 59, 61)',
    msg: { me: 'rgb(0, 169, 162)', em: 'rgb(183, 173, 166)'},
  },
  txt: {
    primo: 'rgb(228, 230, 235)'
  },
  isDark: true,
};


/**
 *
 *
 *
 */
export const light = {
  bg: {
    zero: 'rgb(249, 244, 241)',
    primo: 'rgb(255, 255, 255)',
    due: 'rgb(242, 231, 223)',
    msg: { me: 'rgb(36, 219, 212)', em: 'rgb(243, 233, 226)'},
  },
  txt: {
    primo: 'rgb(18, 18, 18)'
  },
  isDark: false,
};


/**
 *
 *
 *
 */
export const NavLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'rgb(249, 244, 241)',
    card: 'rgb(255, 255, 255)',
    border: 'rgb(242, 231, 223)',
  }
};


/**
 *
 *
 *
 */
export const NavDark = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'rgb(24, 26, 27)',
    card: 'rgb(36, 38, 39)',
    border: 'rgb(58, 59, 61)',
  }
};
