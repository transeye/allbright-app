import React from 'react';
import styled from 'styled-components/native';

import ChatPane from '../src/views/ChatPane';
import * as AuthContext from '../src/components/AuthContext';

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
  const subProps = { route: { params: { channel } } };

  return (
    <AuthContext.Provider>
      <S.Container>
        <ChatPane {...subProps} />
      </S.Container>
    </AuthContext.Provider>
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
