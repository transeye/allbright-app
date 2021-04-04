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
  id: '6hOSFh1G9J1UUpvfUPgU',
  name: 'Freelancers & Consultants',
  imageSrc: 'https://digital-production-uploads-bucket.s3.amazonaws.com/34be34c7-4419-4a38-b3bc-c5c01997dc00',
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
