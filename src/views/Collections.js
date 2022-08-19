import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import * as Nav from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import { TinyButton } from '../components/Button';


export default function Collections(props) {

  const nav = Nav.useNavigation();
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ currOff, setCurrOff ] = React.useState(5);
  const [ collections, setCollections ] = React.useState();

  React.useEffect(() => { onGetCollections(); }, []);

  return (
    <S.Container>
      <S.ScrollView>
        {getInnerContent()}
      </S.ScrollView>
    </S.Container>
  );

  function getInnerContent() {

    const currWin = [0, currOff];
    if (isLoading) return <S.ActivityIndicator />;
    const shownCollections = collections?.courseCollection?.items;
    const currCollections = shownCollections?.slice(...currWin);
    const onMore = () => setCurrOff(prev => (prev + 5));

    return (
      <React.Fragment>
        {currCollections && (
          <React.Fragment>
            {currCollections?.map(getCollection)}
            {currOff < shownCollections?.length && <S.MoreButton onPress={onMore} name={'SHOW MORE'} />}
          </React.Fragment>
        )}
      </React.Fragment>
    );
  }

  async function onGetCollections() {

    const PATH_URL = config.BASE_PATH + '/api/content?collections=true';
    try {
      const data = await (await fetch(PATH_URL)).json();
      setCollections(data);
      setIsLoading(false);
    }  catch (err) {
      Sentry.captureException(err);
    }
  }

  function getCollection(elm) {

    const onPress = () => nav.navigate('Courses.Collection', elm);
    const subProps = { key: elm.sys?.id, onPress };

    return (
      <S.Collection {...subProps}>
        <FastImage style={SS.img} source={{uri: elm.courseCardImage?.url}} />
        <S.InfoContainer>
          <T.H3>{elm.courseName}</T.H3>
          <U.Space height={5} />
          <T.CS opacity={0.7}>
            {elm.coursesCollection.total} courses
          </T.CS>
        </S.InfoContainer>
      </S.Collection>
    );
  }
}

const S = {};

S.Container = styled.View`
  flex: 1;
  position: relative;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 10,
    paddingBottom: 60,
  }],
}))`
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 15px;
`;

S.Separator = styled.View`
  border-bottom-width: 3px;
  border-color: ${p => p.theme.bg.overlay};
  margin: 15px auto;
  width: 60%;
`;

S.SectionContainer = styled.View`
  margin-bottom: 10px;
  padding: 0px 15px;
`;

S.Collection = styled.TouchableOpacity`
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  border-radius: 4px;
  border-width: 1px;
  margin: 0px 15px;
  margin-bottom: 10px;
  position: relative;
`;

S.InfoContainer = styled.View`
  padding: 15px;
`;

S.MoreButton = styled(TinyButton)`
  margin: 10px auto;
`;

const SS = StyleSheet.create({
  img: { height: 380 },
});
