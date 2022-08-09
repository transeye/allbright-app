/**
 *
 *
 *  Resources:
 *  - https://styled-components.com/docs/api#themeprovider
 */'use strict';


import { DefaultTheme } from '@react-navigation/native';

export const colours = {
  cta: '#00605C',
  pebbleBlack: '#414143',
  teal: '#06BDB6',
  paleGreen: '#C8E8E5',
};


export const dark = {
  bg: {
    zero: 'rgb(24, 26, 27)',
    primo: 'rgb(36, 38, 39)',
    due: 'rgb(58, 59, 61)',
    msg: { me: colours.cta, em: 'rgb(183, 173, 166)'},
    info: '#5A159E',
  },
  txt: {
    primo: 'rgb(218, 220, 225)',
    placeholder: 'rgba(185, 185, 187, 0.5)',
  },
  isDark: true,
  colours: colours,
};



export const light = {
  bg: {
    zero: 'rgb(249, 244, 241)',
    primo: 'rgb(255, 255, 255)',
    due: 'rgb(242, 231, 223)',
    msg: { me: colours.cta, em: 'rgb(243, 233, 226)'},
    info: 'rgb(229, 215, 242)',
  },
  txt: {
    primo: 'rgb(45, 45, 47)',
    placeholder: 'rgba(65, 65, 67, 0.5)',
  },
  isDark: false,
  colours: colours,
};



export const NavLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'rgb(249, 244, 241)',
    card: 'rgb(255, 255, 255)',
    border: 'rgb(242, 231, 223)',
  },
};



export const NavDark = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'rgb(24, 26, 27)',
    card: 'rgb(36, 38, 39)',
    border: 'rgb(58, 59, 61)',
  },
};
