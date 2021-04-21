import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';

import * as Atoms from '../atoms';
import CourseCard from '../components/Course.Card';

/**
 *
 *
 *
 */
export default function MyCourses(props) {

  const [ marks, setMarks ] = Recoil.useRecoilStateLoadable(Atoms.bookmarks);

  return (
    <S.ScrollView>
      {marks?.contents?.map(getCourse)}
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  function getCourse(elm) {

    const subProps = { key: elm.sys.id, ...elm };
    return <CourseCard {...subProps} />;
  }
}


/**
 *
 *
 *
 */
const S = {};

S.ScrollView = styled.ScrollView`
  padding-top: 10px;
`;
