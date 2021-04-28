import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as R from 'ramda';

import config from '../config';
import * as A from '../src/atoms';
import * as U from '../src/components/Utils';
import * as T from '../src/components/Typography';
import ConnectButton from '../src/components/ConnectButton';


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
export function Wrapper() {

  const connIds = Recoil.useRecoilValue(A.connIds);
  React.useEffect(() =>  { onInit(); }, []);

  return (
    <S.ScrollView>
      <ConnectButton id="bfaa902d889fd0aff2c3a19dcbfb8359" />
      <U.Space height={20} />
      <ConnectButton id="b6aa84a00e9efb0c70c962be2cf5e178" />
      <U.Space height={20} />
      <ConnectButton id="b6aa84a00e9efb0c70c922be2cf5e178" />
      <U.Space height={20} />
      <ConnectButton />
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  async function onInit() {

    const PATH_URL = `${config.BASE_ANALYTICS}/topUsers`;
    const data = await (await fetch(PATH_URL)).json();
    const ids = R.pluck('id', data);
  }
}




/**
 *
 *
 *
 */
const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 100,

  }]
}))`
  flex: 1;
  padding: 0px 20px;
  background: rgba(250, 125, 0, 0.5);
`;
