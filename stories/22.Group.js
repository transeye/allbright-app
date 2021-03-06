import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Chance } from 'chance';

import * as Utils from './_utils';
import Group from '../src/views/Group';
import * as AuthContext from '../src/components/AuthContext';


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
const GROUP = {
  id: '6hOSFh1G9J1UUpvfUPgU',
  name: 'Freelancers & Consultants',
  description: Chance().paragraph({sentences: 3}),
  imageSrc: 'https://digital-production-uploads-bucket.s3.amazonaws.com/34be34c7-4419-4a38-b3bc-c5c01997dc00',
  members: ['cxP0ja0YGwZBgTZlrdgydYyCNb13', 'ZqJxVrDuX1hTSWxldOA5cqAnNOl1', 'oDHPVoe9ftUI9TYUSnx5rFseR0f2'],
};


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = {
    route: { params: GROUP },
    navigation: {},
  };

  return (
    <AuthContext.Provider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Story">
          <Stack.Screen name="Story" component={() => <Group {...subProps} />} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}
