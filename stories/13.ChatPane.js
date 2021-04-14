import React from 'react';
import styled from 'styled-components/native';
import { Chance } from 'chance';
import ChatPane from '../src/views/ChatPane';
import * as AuthContext from '../src/components/AuthContext';


/**
 *
 *
 *
 */
const ID = 'messaging:!members-7bQOBqufN0ZZK4aVeVrGXk4QWhpg6sy7kNi5rX90PGA';


/**
 *
 *
 *
 */
const LUI = {
  id: '34c4e72385e8637b8f5737d8dda139c2',
  name: 'Aga Poźniak',
  online: false,
  role: 'user',
  profileImageUrl: 'https://digital-production-uploads-bucket.s3.amazonaws.com/ee3ca0b1-1938-48c2-8163-23c373c16743',
};


/**
 *
 *
 *
 */
const MESSAGES = [
  {
    id: '1eb6e9c9-29be-4b18-af34-7fca337625d4',
    text: 'Hello, I have a question regarding using the app. It looks like me messages are not being received by a person I am sending them to. And they seem to be sent. Is there a way to check what is wrong ? Thank you',
    createdAt: 1616862571,
    user: { name: 'Aga Poźniak', id: '34c4e72385e8637b8f5737d8dda139c2' },
    isMe: false
  },
  {
    id: '3d7f20d0-90a8-48da-896d-fcf9a7d788c5',
    text: 'Hi Aga, sorry to hear this! Yes of course, we’ll look into it. Have you only experienced this issue when sending messages via the mobile app or on desktop too? If you could let us know what device/browser (if applicable) you’re using that would be really helpful. Apologies for the inconvenience! Best wishes, Holly',
    createdAt: 1616927757,
    user: { name: 'AllBright', id: 'f6effedad55debd98fbdc801cf03a407' },
    isMe: true
  },
  {
    id: '3de5cd08-9ddb-4ee7-ac2f-d8bcac8d0473',
    text: 'Hi. I am using the app on my iPhone. It looks like the problem solved itself as the person I was messaging texted me that now she received the message. \nThank you for your interest and offer to help \nAga',
    createdAt: 1616949905,
    user: { name: 'Aga Poźniak', id: '34c4e72385e8637b8f5737d8dda139c2' },
    isMe: false
  }
];


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const route = { params: { id: ID, members: [LUI], messages: MESSAGES } };
  const subProps = { route };

  return (
    <ChatPane {...subProps} />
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
  /* background: rgba(250, 125, 0, 0.5); */
`;
