import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { Connect } from '../src/views/_index';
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
export default function CurrentStory() {

  return (
    <AuthContext.Provider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Story">
          <Stack.Screen name="Story" component={Connect} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}
