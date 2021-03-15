import React from 'react';
import { NavigationContainer } from '@react-navigation/native';

import * as AuthContext from '../src/components/AuthContext';
import { PreAuthStack } from '../src/views/_index';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <PreAuthStack />
  );
}
