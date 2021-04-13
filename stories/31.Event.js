import React from 'react';
import styled from 'styled-components/native';
import { createStackNavigator } from '@react-navigation/stack';
import Event from '../src/views/Event';
import Events from '../src/views/Events';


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
const INFO = {
  "startTime": "1618304400",
  "id": "8641d2f58f738c93b084e0da175e0584",
  "cardImage": "https://images.ctfassets.net/zcrlwwog5ikf/6fgJOXdXPGBoQOtJ4WK91K/22dc45387c92110031a2da7453c7ae74/milliesobercurious.jpg",
  "endTime": "1618308000",
  "location": "Zoom",
  "heroImage": "https://images.ctfassets.net/zcrlwwog5ikf/6fgJOXdXPGBoQOtJ4WK91K/22dc45387c92110031a2da7453c7ae74/milliesobercurious.jpg",
  "title": "Sober Girl Society: Is Life Better Without Alcohol? ",
  "description": "There aren’t many 26 year olds who are giving up alcohol. But Millie Gooch is exceptional like that. Aside from deciding to become sober in 2018, the powerhouse behind Sober Girl Society - and now author of the Sober Girl Society Handbook - went and revolutionised the way we talk about drinking. Millie is on a mission to empower women to transform their relationship with alcohol, so we can lead our most fulfilling lives.\n\nIn this event we’ll unpack why and how Millie treats alcohol like a bad ex-boyfriend, why she thinks the wellness industry needs to start talking about drinking, and how she turned a problem into an empire.\n\nFind @sobergirlsociety on Instagram and you’ll see a Millenial-pink confection that makes sobriety seem, well, fun! And without the stigma of words like ‘addict’ and ‘alcoholic’, Millie creates space for women to talk about their relationship with alcohol, minus the scary stuff. \n\n\n\n\n\n\n\n",
  "recordedEventVideoUrl": null,
  "prevId": "2r5d8KR6vbTIrI1TW02z4q",
  "attendees": [
    "5edb91b903ec49239a1ccde18446ff00",
    "53d6c6f60b034067c9f998e9a4dddfff",
    "949cbd1f503d7e026d4d8c36b1444268",
    "0ec3cc64970963138ab95f5964e9995f",
    "b9e65757780b66ac9572dd91feff982e",
    "029656444a03264a9ee47d7d0cfd070d",
    "3184b45b8846a7476b515a51037377f8",
    "6f6825b3b3ecf5dee3790cfc1bb5b7f9",
    "6a3a8648f8846de7e194e9f6659b2fc0",
    "9a7b170f1972283ea3a93980e25bc47b",
    "3d05a089d2518c4507a96d2a7ee5ced3",
    "803352c29fd1a0b8d04e29d4e2253476",
    "fc6059208296815d03f9b0419c2cdd9b",
    "70921c700b94311d680f7245470c514a",
    "426376a952b31fd18c14a69e9f664439",
    "09ff9758088caf5f26cb12ba592846f9",
    "8e9990cf83465a43e5fff501d90c95b3",
    "1085c7cf48b558fb8b99e9274d3d8f55",
    "58624b899007346ec288df5742328f49",
    "e20464a3e7d3bf5b8bae7e0d43c786b0",
    "1dcc4e6408da6123f85383d489c5e1f0",
    "ea434256b708a95076641934599b2391",
    "f19accbcbc6649b2d52c3dfa2d22e248"
  ],
};


/**
 *
 *
 *
 */
function Wrapper() {

  const subProps = { route: { params: INFO } };

  return (
    <S.Container>
      <Event {...subProps} />
    </S.Container>
  );
}


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Event"  component={Wrapper} />
      <Stack.Screen name="Events" component={Events} />
    </Stack.Navigator>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
`;
