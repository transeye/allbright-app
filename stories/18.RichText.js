import React from 'react';
import styled from 'styled-components/native';

import * as Utils from './_utils';
import RichText from '../src/components/RichText';


/**
 *
 *
 *
 */
const FAKE_TEXT = {
  "blocks": [
    {
      "data": {},
      "depth": 0,
      "entityRanges": [],
      "inlineStyleRanges": [],
      "key": "5lr6m",
      "text": "Just text example",
      "type": "unstyled"
    }
  ],
  "entityMap": {}
};


/**
 *
 *
 *
 */
const FAKE_MENTION = {
  "blocks": [
    {
      "data": {},
      "depth": 0,
      "entityRanges": [{"key": 0, "length": 13, "offset": 4}],
      "inlineStyleRanges": [],
      "key": "bo8iq",
      "text": "007 Louisa Holmes",
      "type": "unstyled"
    }
  ],
  "entityMap": {
    "0": {
      "data": {
        "email": "louisa.holmes@example.com",
        "firstName": "Louisa",
        "isFemale": false,
        "isPaid": true,
        "lastName": "Holmes",
        "location": "United Kingdom",
        "name": "Louisa Holmes",
        "stripe": "cus_J0YW6hERd5yCmQ",
        "uid": "dWHIDNL6qUe0w2bOXwIbIH3cf673",
        "wantsNews": false
      },
      "mutability": "SEGMENTED",
      "type": "MENTION"
    }
  }
};


const FAKE_COMPLEX = {
  "blocks": [
    {
      "data": {},
      "depth": 0,
      "entityRanges": [],
      "inlineStyleRanges": [],
      "key": "4ptkd",
      "text": "Testy test with",
      "type": "unstyled"
    },
    {
      "data": {},
      "depth": 0,
      "entityRanges": [],
      "inlineStyleRanges": [],
      "key": "3auvf",
      "text": "",
      "type": "unstyled"
    },
    {
      "data": {},
      "depth": 0,
      "entityRanges": [],
      "inlineStyleRanges": [],
      "key": "d50oi",
      "text": "2 blocks but also",
      "type": "unstyled"
    },
    {
      "data": {},
      "depth": 0,
      "entityRanges": [],
      "inlineStyleRanges": [],
      "key": "9fl5i",
      "text": "",
      "type": "unstyled"
    },
    {
      "data": {},
      "depth": 0,
      "entityRanges": [],
      "inlineStyleRanges": [],
      "key": "e9jun",
      "text": "one more block just in case",
      "type": "unstyled"
    },
    {
      "data": {},
      "depth": 0,
      "entityRanges": [],
      "inlineStyleRanges": [],
      "key": "789ca",
      "text": "",
      "type": "unstyled"
    },
    {
      "data": {},
      "depth": 0,
      "entityRanges": [{"key": 0, "length": 13, "offset": 21}],
      "inlineStyleRanges": [],
      "key": "8ni5e",
      "text": "what about a mention Louisa Holmes",
      "type": "unstyled"
    }
  ],
  "entityMap": {
    "0": {
      "data": {
        "email": "louisa.holmes@example.com",
        "firstName": "Louisa",
        "isFemale": false,
        "isPaid": true,
        "lastName": "Holmes",
        "location": "United Kingdom",
        "name": "Louisa Holmes",
        "stripe": "cus_J0YW6hERd5yCmQ",
        "uid": "dWHIDNL6qUe0w2bOXwIbIH3cf673",
        "wantsNews": false
      },
      "mutability": "SEGMENTED",
      "type": "MENTION"
    }
  }
};


/**
 *
 *
 *
 */
const FAKE_MULTI = {
  "blocks": [
    {
      "data": {},
      "depth": 0,
      "entityRanges": [],
      "inlineStyleRanges": [],
      "key": "99rn6",
      "text": "Two blocks with text",
      "type": "unstyled"
    },
    {
      "data": {},
      "depth": 0,
      "entityRanges": [
        {"key": 0, "length": 13, "offset": 22 },
        {"key": 1, "length": 16, "offset": 40},
        {"key": 2, "length": 14, "offset": 59}
      ],
      "inlineStyleRanges": [],
      "key": "aekcf",
      "text": "but also two mentions Louisa Holmes and Lottie Carpenter + Mabel Robinson",
      "type": "unstyled"
    }
  ],
  "entityMap": {
    "0": {
      "data": {
        "email": "louisa.holmes@example.com",
        "firstName": "Louisa",
        "isFemale": false,
        "isPaid": true,
        "lastName": "Holmes",
        "location": "United Kingdom",
        "name": "Louisa Holmes",
        "stripe": "cus_J0YW6hERd5yCmQ",
        "uid": "dWHIDNL6qUe0w2bOXwIbIH3cf673",
        "wantsNews": false
      },
      "mutability": "SEGMENTED",
      "type": "MENTION"
    },
    "1": {
      "data": {
        "email": "lottie.carpenter@example.com",
        "firstName": "Lottie",
        "isFemale": false,
        "isPaid": true,
        "lastName": "Carpenter",
        "location": "United Kingdom",
        "name": "Lottie Carpenter",
        "uid": "2BX0aBoi1COi7iVaSw4rDWVAuSR2",
        "wantsNews": false
      },
      "mutability": "SEGMENTED",
      "type": "MENTION"
    },
    "2": {
      "data": {
        "aboutMe": "I'm here to connect",
        "city": "London",
        "company": "AllBright",
        "email": "9@t.co",
        "firstName": "Mabel",
        "goals": "",
        "imageSrc": "https://firebasestorage.googleapis.com/v0/b/delete-14bd8.appspot.com/o/c32a10f8-5345-a6c4-86f7-39f56c4a564b?alt=media&token=d7d7e9a8-72ed-4cea-8341-b1bb5e05c46c",
        "industry": "",
        "instagram": "",
        "isFemale": false,
        "isPaid": true,
        "jobLevel": "Lead",
        "jobTitle": "Developer",
        "lastName": "Robinson",
        "linkedin": "",
        "location": "United Kingdom",
        "name": "Mabel Robinson",
        "talkAbout": "",
        "uid": "oTx0TuCR7eXldjL4jHhKw2H8myj2",
        "wantsNews": false,
        "website": ""
      },
      "mutability": "SEGMENTED",
      "type": "MENTION"
    }
  }
};


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = { editorContent: FAKE_MULTI };

  return (
    <S.Container>
      <RichText {...subProps} />
    </S.Container>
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
  flex-direction: row;
  align-items: center;
  background: rgba(125, 125, 125, 0.5);
`;
