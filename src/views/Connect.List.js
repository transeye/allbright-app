import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Dimensions, FlatList, StyleSheet } from 'react-native';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import { BasicHeader } from '../components/Header';
import ImageInitials from '../components/ImageInitials';
import Button, { TinyButton } from '../components/Button';
import * as Cards from '../components/Cards';



export default function ConnectList(props) {

  const params = props.route.params;
  const { contents: connIds } = Recoil.useRecoilValueLoadable(Atoms.connIds);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ users, setUsers ] = React.useState([]);
  const [ offset, setOffset ] = React.useState(0);
  const { ids, total } = React.useMemo(getPage, [connIds, offset]);
  React.useEffect(() => { getIdsData(); }, [ids]);
  let name = 'My connections';
  if (params.type === 'PENDING_TO_ME') {
    name = 'Received connections';
  } else if (params.type === 'PENDING_FROM_ME') {
    name = 'Sent connections';
  }

  return (
    <S.Container>
      <BasicHeader name={`${name} (${total})`} {...props} />
      <FlatList
        renderItem={e => <Cards.List {...e.item} />}
        keyExtractor={e => e.id}
        data={users}
      />
    </S.Container>
  );


  function getPage() {

    const currIds = u.filterToArray(connIds, (key, elm) => {
      if (params.type === 'PENDING_TO_ME') {
        return elm.state === 'PENDING' && !elm.isMe;
      } else if (params.type === 'PENDING_FROM_ME') {
        return elm.state === 'PENDING' && elm.isMe;
      } else {
        return elm.state === params.type;
      }
    });
    const currIdsSort = currIds.sort(elm => elm.isMe === false ? -1 : 1);
    return { ids: currIdsSort.slice(offset, offset + 50), total: currIds.length };
  }


  async function getIdsData() {
    const currIds = R.pluck('key', ids);
    try {
      const response = await (await fetch(`${config.BASE_PATH}/api/users.get-by-ids`, {
        method: 'POST',
        headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(currIds),
      })).json();

      setUsers(response);
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))``;
