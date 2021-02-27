/**
 *
 *
 *
 */
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';


import Home from './Home';
import Foo from './Foo';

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
export default function StackNavigator() {

  return (
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="Foo" component={Foo} />
    </Stack.Navigator>
  );
}
