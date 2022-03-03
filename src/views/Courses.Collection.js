import React from 'react';
import styled from 'styled-components/native';
import * as Sentry from '@sentry/react-native';
import * as Navi from '@react-navigation/native';

import * as T from '../components/Typography';
import config from '../../config';
import { BasicHeader } from '../components/Header';
import CourseCard from '../components/Course.Card';



export default function CourseCollection(props) {
  const params = props.route.params;

  const nav = Navi.useNavigation();
  const [collection, setCollection] = React.useState(!params.collectionSlug ? params : undefined);
  React.useEffect(() => { onGetCollection(); }, [params.collectionSlug]);


  return (
    <S.Container>
      <BasicHeader name={collection?.courseName} />
      <S.ScrollView>
        <S.InfoContainer>
          <T.CM>{collection?.courseDescription}</T.CM>
        </S.InfoContainer>
        {!collection && <S.ActivityIndicator />}
        {collection?.coursesCollection?.items?.map(getCourse)}
      </S.ScrollView>
    </S.Container>
  );

  async function onGetCollection() {
    if (!params.collectionSlug) {return;}

    try {
      const data = await (
        await fetch(`${config.BASE_PATH}/api/content?collections=true`)
      ).json();

      const collectionData = data?.courseCollection?.items.find(
        ({urlSlug}) => urlSlug === params.collectionSlug,
      );
      setCollection(collectionData);
    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
      nav.navigate('Collections');
    }
  }

  function getCourse(elm) {
    const subProps = {key: elm?.sys?.id, ...elm};
    return <CourseCard {...subProps} />;
  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{}],
}))`
`;

S.InfoContainer = styled.View`
  padding: 10px 15px;
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 15px;
`;
