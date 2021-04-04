import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
// import * as Haptic from 'expo-haptics';
// import { BlurView } from 'expo-blur';
// import * as MediaLibrary from 'expo-media-library';
// import * as Notifications from 'expo-notifications';
// import Constants from 'expo-constants';
import * as Utils from './_utils';
import Activity from '../src/components/Activity';


/**
 *
 *
 *
 */
// console.log('Constants.manifest', Constants.manifest)


/**
 *
 *
 *
 */
const Stack = createStackNavigator();


/**
 *
 *
 *
 */
function Wrapper(props) {

  const subProps = {
    isShort: true,
    ...Utils.getActivityPost(),
  };

  return (
    <S.Container>
      <Activity {...subProps} />
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <Stack.Navigator>
      <Stack.Screen name="Story" component={Wrapper} />
    </Stack.Navigator>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  flex-direction: row;
  align-items: center;
  padding: 0px 20px;
  background: ${p => p.theme.bg.zero};
`;
