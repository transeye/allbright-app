/**
 *
 *
 *
 */
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';


import AppStart from './AppStart';
import Register from './Register';
import Welcome from './On.Welcome';
import Goals from './On.Goals';
import Login from './Login';
import Home from './Home';
import Reset from './Reset';


/**
 *
 *
 *
 */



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
    <Stack.Navigator initialRouteName="Welcome">
      <Stack.Screen name="AppStart" component={AppStart} options={{headerShown: false}} />
      <Stack.Screen name="Register" component={Register} />
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="Goals" component={Goals} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Reset" component={Reset} />
      <Stack.Screen name="Home" component={Home} />
    </Stack.Navigator>
  );
}
