import React from 'react';
import styled from 'styled-components/native';
import * as R from 'ramda';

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
      "entityRanges": [
        {
          "key": 0,
          "length": 13,
          "offset": 21
        }
      ],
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
export default function RichText(props) {
  console.log(`RichText:props`, props);
  const hasNoEntity = R.isEmpty(props.entityMap);
  const text =

  if (hasNoEntity) return <T.CM>

  return (
    <S.Container />
  );

  function hasEntity() {

  }
}


/**
 *
 *
 *
 */
export function Mention(props) {

  return null;
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`

`;
