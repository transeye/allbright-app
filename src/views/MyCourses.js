import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sentry from '@sentry/react-native';
import API from '../utils/API';

import * as Atoms from '../atoms';
import * as c from '../constants';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import CourseCard from '../components/Course.Card';
import Loading from '../components/Loading';


export default function MyCourses() {

  const userState = Recoil.useRecoilValue(Atoms.userState);

  const [ savedCourses, setSavedCourses ] = Recoil.useRecoilState(Atoms.bookmarks);
  const [ startedCourses, setStartedCourses ] = Recoil.useRecoilState(Atoms.startedCourses);
  const [ allCourses, setAllCourses ] = React.useState([]);
  const [ incompletedCourses, setIncompletedCourses ] = React.useState([]);
  const [ completedCourses, setCompletedCourses ] = React.useState([]);
  const [ isLoading, setIsLoading ] = React.useState(false);

  React.useEffect(() => { getSavedCourses(); getStartedCourses(); }, []);
  React.useEffect(() => { filterStartedCourses() }, [startedCourses]);

  return (
    <S.ScrollView>
      {isLoading && <Loading/>}
      <CoursesSection
        title='Pick up where you left off'
        hasLessons={!!incompletedCourses.length}
        lessons={incompletedCourses.map(getCourse)}
        noLessonsText='You have no courses currently in progress. Why not start a new one now?'
      />
      <CoursesSection
        title='Saved courses'
        hasLessons={!!savedCourses.length}
        lessons={savedCourses?.map(getCourse)}
        noLessonsText='You do not have any saved courses. Click the bookmark icon on a course to save it here!'
      />
      <CoursesSection
        title='Completed courses'
        hasLessons={!!completedCourses.length}
        lessons={completedCourses.map(getCourse)}
        noLessonsText="You haven't finished any courses yet. Keep going!"
      />
      <U.Space height={30} />
    </S.ScrollView>
  );

  function CoursesSection(props) {

    return (
      <>
        <S.SectionTitle>
          <T.H3>{props.title}</T.H3>
        </S.SectionTitle>
        <U.Space height={5} />
        {props.hasLessons ? 
          <>
            <U.Space height={5}/>
            {props.lessons}
          </> 
        : 
          <S.SectionText>
            <T.CM>{props.noLessonsText}</T.CM>
          </S.SectionText>
        }
        <U.Space height={10} />
      </>
    );
  }

  async function getSavedCourses() {

    if (savedCourses.length > 0) return null;

    setIsLoading(true);

    try {
      const {data} = await API.post('content?courses=true', {noAuth: true});

      setSavedCourses(data.filter(course => userState.savedCourses.includes(course.sys.id)));
    } catch (err) {
      Sentry.captureException(err);
    }

    setIsLoading(false);
  }

  async function getStartedCourses() {

    if (startedCourses.length > 0) return null;

    setIsLoading(true);

    try {
      const {data} = await API.post('content?courses=true', {noAuth: true});
      setAllCourses(data);
      setStartedCourses(userState?.courses || []);
    } catch (err) {
      Sentry.captureException(err);
    }

    setIsLoading(false);
  }

  function getCourse(elm) {
    const subProps = { key: elm.sys.id, ...elm };
    return <CourseCard {...subProps} />;
  }

  function filterStartedCourses() {

    if (!startedCourses.length) return;

    let newIncompletedCourses = [];
    let newCompletedCourses = [];

    startedCourses.forEach(course => {
      const myStartedCourse = allCourses.find(e => e.sys.id === course.id);
      if (!myStartedCourse) return;
      const lessonLength = myStartedCourse.lessonActivitiesCollection.items.length;
      const completedLessonLength = course.completedLessons.length;
      const progress = completedLessonLength / lessonLength;
      if (progress === 1) newCompletedCourses.push(myStartedCourse);
      else newIncompletedCourses.push(myStartedCourse);
    });

    setCompletedCourses(newCompletedCourses);
    setIncompletedCourses(newIncompletedCourses);
  }
}


const S = {};

S.ScrollView = styled.ScrollView`
  padding-top: 15px;
`;

S.SectionTitle = styled.View`
  padding-left: 15px;
`

S.SectionText = styled.View`
  padding-left: 20px;
`