import React from 'react';
import styled from 'styled-components/native';

import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import CourseCard from '../components/Course.Card';


/**
 *
 *
 *
 */
export default function CourseCollection(props) {

  const params = props.route.params;
  // console.log(`params`, params);

  return (
    <S.Container>
      <BasicHeader name={params.courseName} />
      <S.ScrollView>
        <S.InfoContainer>
          <T.CM>{params.courseDescription}</T.CM>
        </S.InfoContainer>
        {params.coursesCollection?.items?.map(getCourse)}
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getCourse(elm) {

    const subProps = { key: elm?.sys?.id, ...elm };
    return <CourseCard {...subProps} />;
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
  contentContainerStyle: [{}]
}))`
`;

S.InfoContainer = styled.View`
  padding: 10px 15px;
`;
