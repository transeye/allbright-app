import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import Profile from '../src/views/Profile';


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
const USER = {
  "jobTitle": "Global CRM Manager",
  "jobCompany": "BMOGAM",
  "jobLevel": "Manager",
  "jobIndustry": "Accounting and Finance",
  "goals": [],
  "firstName": "Jen",
  "lastName": "Smith",
  "name": "Jen Smith",
  "id": "446e71966c23770da83bd719d898f11b",
  "role": "user",
  "imageSrc": "https://digital-production-uploads-bucket.s3.amazonaws.com/51d085d7-ea9a-4a3c-aa5d-124e5c1b2d3a",
  "displayName": "Jen Smith"
};


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = {
    route: { params: USER },
    navigation: {},
  };

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Story" component={() => <Profile {...subProps} />} />
    </Stack.Navigator>
  );
}
