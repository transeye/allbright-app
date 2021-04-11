import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import Report from '../src/views/Report';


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
const PARAMS = {
  "profile": {
    "jobTitle": "Founder - Olive Rossley ",
    "jobCompany": "Tax Partner - Eacotts ",
    "jobLevel": "Executive",
    "jobIndustry": "Accounting and Finance",
    "goals": null,
    "firstName": "Leila",
    "lastName": "Sangar",
    "name": "Leila Sangar",
    "id": "56af05e334fb605c003fc8bb55cde84d",
    "role": "user",
    "imageSrc": "https://digital-production-uploads-bucket.s3.amazonaws.com/09d68dc5-5767-4fdd-825f-39b959180c0a",
    "displayName": "Leila Sangar"
  }
};

/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Report" component={Report} />
    </Stack.Navigator>
  );
}
