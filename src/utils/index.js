/**
 *
 *
 *
 */
import { Dimensions, Platform } from 'react-native';
const { height, width } = Dimensions.get('window');


/**
 *
 *
 *
 */
export const smallScreen = width <= 374;


/**
 *
 *
 *
 */
export const iPhoneX = Platform.OS === 'ios' && width === 375 && height === 812;
