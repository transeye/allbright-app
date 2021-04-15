import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { EditPart } from '../src/views/_index';
import EditArticle from '../src/views/Edit.Article';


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
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Story"        component={EditPart}    />
      <Stack.Screen name="Edit.Article" component={EditArticle} />
    </Stack.Navigator>
  );
}
