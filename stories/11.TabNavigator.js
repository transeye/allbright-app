import React from 'react';
import { NavigationContainer } from '@react-navigation/native';

import { TabNavigator } from '../src/views/_index';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <NavigationContainer>
      <TabNavigator />
    </NavigationContainer>
  );
}
