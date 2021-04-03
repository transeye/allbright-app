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
const chance = Chance();


/**
 *
 *
 *
 */
const URL = 'sendbird_group_channel_77217281_3757188ec3ee09e7d1acc5954f6a19177149d2c2';


/**
 *
 *
 *
 */
const FOO = {
  lastSeenAt: 0,
  userId: "ZqJxVrDuX1hTSWxldOA5cqAnNOl1",
  metaData: {lastName: "Shyti", email: "besartshyti@gmail.com", firstName: "Besart"},
  plainProfileUrl: "https://firebasestorage.googleapis.com/v0/b/delete-14bd8.appspot.com/o/0000-me.jpeg?alt=media&token=f775c0b5-951e-42a5-b235-88c80c65b7ed"
};


/**
 *
 *
 *
 */
const BAR = {
  lastSeenAt: 1614883297000,
  userId: "fhkLUQlJWKSUN9eviujTRkekG4r1",
  metaData: {lastName: "Sofer", email: "5@t.co", firstName: "Izaak"},
  plainProfileUrl: "https://firebasestorage.googleapis.com/v0/b/delete-14bd8.appspot.com/o/Celebrating_achievements_from_female_founders_in_2020_Website_hero-min.jpeg?alt=media&token=eaae0e6b-6000-4cee-b12d-4216a5fd076b"
};


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const channel = { url: URL, members: [FOO, BAR], createPreviousMessageListQuery: () => ({}) };
  const route = { params: { channel } };
  const messages = [
    {isMe: false, message: chance.sentence({words: 15}), createdAt: Date.now() + (1 * 900000)},
    {isMe: true,  message: chance.sentence({words: 15}), createdAt: Date.now() + (2 * 900000)},
    {isMe: false, message: chance.sentence({words: 15}), createdAt: Date.now() + (3 * 900000)},
    {isMe: true,  message: chance.sentence({words: 15}), createdAt: Date.now() + (4 * 900000)},
    {isMe: false, message: chance.sentence({words: 15}), createdAt: Date.now() + (5 * 900000)},
    {isMe: true,  message: chance.sentence({words: 15}), createdAt: Date.now() + (6 * 900000)},
    {isMe: false, message: chance.sentence({words: 15}), createdAt: Date.now() + (7 * 900000)},
    {isMe: false, message: chance.sentence({words: 15}), createdAt: Date.now() + (8 * 900000)},
    {isMe: false, message: chance.sentence({words: 15}), createdAt: Date.now() + (9 * 900000)},
  ];
  const subProps = { messages, route };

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
