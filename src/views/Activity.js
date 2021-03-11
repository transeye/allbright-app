import React from 'react';
import styled from 'styled-components/native';
import { Platform, Keyboard } from 'react-native';
import * as R from 'ramda';
import * as stream from 'getstream';

import * as T from '../components/Typography';
import { TinyButton } from '../components/Button';
import { BasicHeader } from '../components/Header';
import Activity from '../components/Activity';
import ActivityLoading from '../components/ActivityLoading';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
export default function ActivityPage(props) {

  const params = props.route.params;
  const [ store, setStore ] = React.useState(params);
  const auth = React.useContext(AuthContext.Context);
  React.useEffect(() => { onMountUpdate(); }, []);

  return (
    <S.SuperContainer>
      <BasicHeader {...props} name={'Post'} />
      <S.ScrollView>
        {getIsDataOnlyId() ? (
          <ActivityLoading />
        ) : (
          <Activity
            {...store}
            noLink={true}
            isShort={false}
          />
        )}
      </S.ScrollView>
      <SubTextArea />
    </S.SuperContainer>
  );

  /**
   *
   *
   *
   */
  function getIsDataOnlyId() {

    const { id, ...info } = store;
    return R.isEmpty(info);
  }

  /**
   *
   *
   *
   */
  function SubTextArea() {

    return (
      <S.TextAreaContainer>
        <S.TextArea
          placeholder={'Write a comment...'}
          multiline={true}
        />
        <S.PostWrapper>
          <TinyButton width={55} onPress={onPressPost}>
            <T.C color={'rgb(65, 65, 67)'}>
              POST
            </T.C>
          </TinyButton>
        </S.PostWrapper>
      </S.TextAreaContainer>
    );
  }

  /**
   *
   *
   *
   */
  async function onMountUpdate() {

    const { id, ...info } = store;
    if (!R.isEmpty(info)) return;

    const reactions = {
      own: true,
      counts: true,
      recent: true
    };

    const opts = {
      enrich: true,
      id_gte: id,
      id_lte: id,
      reactions,
    };

    const { STREAM_TOKEN, STREAM_KEY, STREAM_APP, USER } = auth.info;
    const client = stream.connect(STREAM_KEY, STREAM_TOKEN, STREAM_APP);
    const ref = client.feed('public', USER.id);
    const [ data = {} ] = (await ref.get(opts)).results;
    setStore(data);
  }

  /**
   *
   *
   *
   */
  async function onPressPost() {}
}


/**
 *
 *
 *
 */
const S = {};

S.WaitContainer = styled.View`
  flex: 1
  background: rgb(255, 255, 255);
`;

S.SuperContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: -30,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.Container = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: 70,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
  background: rgb(255, 255, 255);
`;

S.InnerContainer = styled.TouchableOpacity`
  flex: 1;
`;

S.ScrollView = styled.ScrollView`

`;

S.TextAreaContainer = styled.View`
  margin-top: auto;
  background: rgb(255, 255, 255);
  border-color: rgb(242, 231, 223);
  border-top-width: 0.5px;
  display: flex;
  flex-direction: row;
`;

S.TextArea = styled.TextInput`
  flex: 1;
  min-height: 30px;
  padding: 15px 15px;
  margin-bottom: 40px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  line-height: 22px;
`;

S.PostWrapper = styled.TouchableOpacity`
  width: 80px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-end;
  padding-bottom: 40px;
`;
