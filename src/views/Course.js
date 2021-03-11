import React from 'react';
import styled from 'styled-components/native';
import { useNavigation } from '@react-navigation/native';

import config from '../../config';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
export default function Course(props) {

  const navigation = useNavigation();
  const auth = React.useContext(AuthContext.Context);
  const [ info, setInfo ] = React.useState();
  React.useEffect(() => { getGetInfo(); }, []);
  if (!info) return null;

  return (
    <S.Container>
      <U.Space height={200} />
      <S.ScrollView showsVerticalScrollIndicator={false}>
        <T.H3>{info.lessonName}</T.H3>
        <U.Space height={10} />
        <T.CL>{info.lessonIntroductionText}</T.CL>
        <S.Activities>
          {info.lessonActivitiesCollection.items.map(getActivity)}
        </S.Activities>
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getGetInfo() {

    const { id } = props.route.params.sys;
    const PATH_URL = config.BASE_PATH + '/api/content?course=' + id;
    const opts = { headers: { JWT: auth.info.JWT } };
    const data = await (await fetch(PATH_URL, opts)).json();
    setInfo(data.lesson);
  }

  /**
   *
   *
   *
   */
  function getActivity(elm) {

    return (
      <S.Activity>
        <Icons.Play />
        <U.Space width={5} />
        <T.CMB>{elm.activityTitle}</T.CMB>
        <T.CM style={{marginLeft: 'auto'}}>{elm.runtime}</T.CM>
      </S.Activity>
    );
  }
}


/**
 *
 *
 *
 */
const S = {};

S.SafeArea = styled.View`
  position: relative;
  flex: 1;
`;

S.Container = styled.View`
  flex: 1;
  display: flex;
`;

S.ScrollView = styled.ScrollView`
  padding: 10px 15px;
`;

S.Activities = styled.View`
  border-width: 1px;
  border-color: rgb(242, 231, 223);
  border-radius: 4px;
  background: rgb(255, 255, 255);
  margin-top: 30px;
`;

S.Activity = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 10px;
`;
