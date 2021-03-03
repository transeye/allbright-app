/**
 *
 *
 *
 */
import React from 'react';
import { Chance } from 'chance';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

/**
 *
 *
 *
 */
export function Navigator(props) {

  return null;
  // console.log(`Navigator:props`, props);
  // const Stack = createStackNavigator();
  // const Child = props.children;
  //
  // return (
  //   <NavigationContainer>
  //     <Stack.Navigator initialRouteName="Story">
  //       <Stack.Screen name="Story" component={Child} />
  //     </Stack.Navigator>
  //   </NavigationContainer>
  // );
}


/**
 *
 *
 *
 */
export const wait = t => new Promise(ok => setTimeout(ok, t));


/**
 *
 *
 *
 */
export function getEditorContent() {

  return {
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
}


/**
 *
 *
 *
 */
export function getUser() {

  const inst = Chance();
  const first = inst.first({gender: 'female'});
  const last = inst.last({nationality: 'en'});
  const name = `${first} ${last}`;
  const inits = first.charAt(0) + last.charAt(0);
  const email = `${first}.${last}@example.com`.toLowerCase();
  const pixel = Math.floor(((Math.random() * 2) + 1) * 100);

  return {
    "id": inst.guid(),
    "created_at": "2021-01-25T19:04:01.106156Z",
    "updated_at": "2021-01-25T19:21:07.496096Z",
    "data": {
      "firstName": first,
      "lastName": last,
      "name": name,
      "inits": inits,
      "email": email,
      "imageSrc": 'https://picsum.photos/' + pixel,
      "aboutMe": "",
      "city": inst.city(),
      "company": inst.company(),
      "goals": "",
      "industry": "",
      "instagram": "",
      "isFemale": false,
      "isPaid": true,
      "jobLevel": "",
      "jobTitle": inst.profession(),
      "linkedin": "",
      "location": inst.country({ full: true }),
      "talkAbout": "",
      "wantsNews": false,
      "website": ""
    }
  };
}


/**
 *
 *
 *
 */
export function getReaction(type='like') {

  const inst = Chance();
  const user = getUser();
  const reply = [ getReply(), getReply() ];
  const words = Math.floor(Math.random() * 25) + 1;

  return {
    "id": inst.guid(),
    "created_at": "2021-01-26T00:58:32.894116Z",
    "updated_at": "2021-01-26T00:58:32.894116Z",
    "user_id": user.id,
    "user": user,
    "kind": type,
    "activity_id": "160ed880-5e7f-11eb-8bac-128a130028af",
    "data": { "text": inst.sentence({ words: words }) },
    "parent": "",
    "latest_children": { reply },
    "children_counts": { reply: 2 }
  };
}

/**
 *
 *
 *
 */
export function getReply() {

  const inst = Chance();
  const user = getUser();
  const words = Math.floor(Math.random() * 10) + 1;

  return {
    "id": inst.guid(),
    "created_at": "2021-01-28T14:20:05.121493Z",
    "updated_at": "2021-01-28T14:20:05.121493Z",
    "user_id": "ZqJxVrDuX1hTSWxldOA5cqAnNOl1",
    "user": user,
    "activity_id": inst.guid(),
    "children_counts": {},
    "data": {"text": inst.sentence({words})},
    "kind": "reply",
    "latest_children": {},
    "parent": "2b77250d-2d3e-439e-a778-52ad3a3d6836",
  };
}


/**
 *
 *
 *
 */
export function getActivityPost() {

  const inst = Chance();
  const user = getUser();
  const words = Math.floor(Math.random() * 10) + 1;
  const like = [ getReaction(), getReaction(), getReaction() ];
  const comment = Array(10).fill().map(() => getReaction('comment'));

  return {
    "id": "160ed880-5e7f-11eb-8bac-128a130028af",
    "foreign_id": "",
    "time": "2021-01-24T20:02:28.886131",
    "actor": user,
    "verb": "post",
    "post": inst.sentence({words}),
    "object": "{}",
    "editorContent": getEditorContent(),
    "origin": null,
    "target": "",
    "latest_reactions": { comment, like },
    "reaction_counts": { comment: 5, like: 5 },
  };
}


/**
 *
 *
 *
 */
export function getActivity(type='like') {

  const inst = Chance();
  const user = getUser();
  const reaction = getReaction(type);

  return {
    "id": inst.guid(),
    "foreign_id": "reaction:" + reaction.id,
    "time": "2021-01-25T23:49:39.153797",
    "origin": null,
    "verb": type,
    "target": "",
    "actor": user,
    "reaction": reaction,
    "object": getActivityPost(),
  };
}


/**
 *
 *
 *
 */
export function getNotification(type, num) {

  type = type ?? Math.random() > 0.5 ? 'like' : 'comment';
  num = num ?? Math.floor(Math.random() * 3) + 1;
  const activities = Array(num).fill().map(_ => getActivity(type));

  return {
    "activities": activities,
    "activity_count": num,
    "actor_count": num,
    "created_at": "2021-01-26T00:58:32.905528",
    "group": "comment_2021-01-26_SA:160ed880-5e7f-11eb-8bac-128a130028af",
    "id": "9ca6d830-5f71-11eb-8080-80014449e23b.comment_2021-01-26_SA:160ed880-5e7f-11eb-8bac-128a130028af",
    "is_read": false,
    "is_seen": false,
    "updated_at": "2021-01-26T00:58:32.905528",
    "verb": type
  };
}
