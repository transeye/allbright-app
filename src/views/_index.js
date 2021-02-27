/**
 *
 *
 *
 */
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';


import Home from './Home';
import Foo from './Foo';
import Login from './Login';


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
    <Stack.Navigator initialRouteName="Login">
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="Foo" component={Foo} />
    </Stack.Navigator>
  );
}
