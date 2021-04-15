import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { EditPart } from '../src/views/_index';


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
      <Stack.Screen name="Story" component={EditPart} />
    </Stack.Navigator>
  );
}
