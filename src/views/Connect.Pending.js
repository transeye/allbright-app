import React from 'react';
import styled from 'styled-components';
import RN, { ActivityIndicator, Dimensions, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import config from '../../config';
import * as c from '../constants';
import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import ImageInitials from '../components/ImageInitials';
import Button, { TinyButton } from '../components/Button';


/**
 *
 *
 *
 */
export default function ConnectPending(props) {

  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ pendin, setPendin ] = React.useState();
  React.useEffect(() => { onInit(); }, []);
  const name = `Pending Connections (${pendin?.length})`;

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
  async function onInit() {

    const maybeCurrPendin = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_PENDING);
    if (!maybeCurrPendin) return setIsLoading(false);
    setPendin(JSON.parse(maybeCurrPendin ?? '[]'));
    setIsLoading(false);
  }

  /**
   *
   *
   *
   */
  function getInnerContent() {

    if (isLoading) return <ActivityIndicator />;
    return pendin.map(getConn);
  }

  /**
   *
   *
   *
   */
  function getConn(elm) {

    const { jobTitle, jobCompany } = elm.user;
    const desc = [jobTitle, jobCompany].filter(e => e).join(' - ');
    const name = elm.user.displayName ?? elm.user.name;
    const id = elm.user.uid ?? elm.user.id;
    const onPress = () => props.navigation.push('Profile', elm.user);

    return (
      <SC.Container onPress={onPress} key={elm.user.id}>
        <ImageInitials size={'big'} {...elm.user} />
        <SC.InfoContainer>
          <T.H4>{name}</T.H4>
          {!!desc && <T.CS>{u.trimStr(desc, 25)}</T.CS>}
        </SC.InfoContainer>
        {elm.isMe ? (
          <SC.FadeButton>
            REQUESTED
          </SC.FadeButton>
        ): (
          <SC.Button>
            ACCEPT
          </SC.Button>
        )}
      </SC.Container>
    );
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
}))`

`;


/**
 *
 *
 *
 */
const SC = {};

SC.Container = styled.TouchableOpacity`
  width: 100%;
  display: flex;
  flex-direction: row;
  padding: 5px 15px;
  padding-top: 15px;
`;

SC.InfoContainer = styled.View`
  margin-left: 10px;
`;

SC.Button = styled(Button)`
  margin-left: auto;
  width: 90px;
  height: 35px;
`;

SC.FadeButton = styled(Button)`
  margin-left: auto;
  width: 110px;
  height: 35px;
  background: rgb(137, 137, 137);
`;
