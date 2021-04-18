import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { ActivityIndicator, Dimensions, StyleSheet } from 'react-native';
import * as R from 'ramda';

import config from '../../config';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import { BasicHeader } from '../components/Header';
import ImageInitials from '../components/ImageInitials';
import Button, { TinyButton } from '../components/Button';
import * as Cards from '../components/Cards';


/**
 *
 *
 *
 *
 */
export default function ConnectList(props) {

  const params = props.route.params;
  const { contents: connIds } = Recoil.useRecoilValueLoadable(Atoms.connIds);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ users, setUsers ] = React.useState([]);
  const [ offset, setOffset ] = React.useState(0);
  const { ids, total } = React.useMemo(getPage, [connIds, offset]);
  React.useEffect(() => { getIdsData(); }, [ids]);
  const name = `Pending Connections (${total})`;

  return (
    <S.Container>
      <BasicHeader name={name} {...props} />
      <S.ScrollView>
        {getInnerContent()}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getPage() {

    const currIds = u.filterToArray(connIds, (key, elm) => elm.state === params.type);
    const currIdsSort = currIds.sort(elm => elm.isMe === false ? -1 : 1);
    return { ids: currIdsSort.slice(offset, offset + 20), total: currIds.length };
  }

  /**
   *
   *
   *
   */
  async function getIdsData() {

    const currIds = R.pluck('key', ids);
    const PATH_URL = `${config.BASE_ANALYTICS}/query/users`;
    const opts = { method: 'POST', body: JSON.stringify(currIds) };
    const response = await (await fetch(PATH_URL, opts)).json();
    setUsers(response);
  }

  /**
   *
   *
   *
   */
  function getInnerContent() {

    return users.map(e => (
      <Cards.List key={e.id} {...e} />
    ));
  }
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

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))``;
