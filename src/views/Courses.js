import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sentry from '@sentry/react-native';

import CONTENT_TAGS from '../utils/content-tags';
import API from '../utils/API';
import * as c from '../constants';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import { TinyButton } from '../components/Button';
import CourseCard from '../components/Course.Card';
import Filter from '../components/Filter';
import PromoBanner from '../components/PromoBanner';


export default function Courses() {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const canFilter = !userState.isPaid;
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ currOff, setCurrOff ] = React.useState(5);
  const [ courses, setCourses ] = React.useState();
  const [ showAccessCourses, setShowAccessCourses ] = React.useState(false);
  const [ selectedTags, setSelectedTags ] = React.useState([]);
  const [ filteredCourses, setFilteredCourses ] = React.useState([]);

  React.useEffect(() => { onGetCourses(); }, []);
  React.useEffect(filterCourses, [courses, selectedTags]);

  const filterProps = {
    list: CONTENT_TAGS,
    value: selectedTags,
    onSelect: setSelectedTags,
  }

  return (
    <S.Container>
      <Filter {...filterProps}/>
      <S.ScrollView>
      <PromoBanner page="academy" />
        {canFilter &&
          <S.TickBoxWrapper onPress={() => setShowAccessCourses(!showAccessCourses)}>
            <S.TickBox showAccessCourses={showAccessCourses}>
              {showAccessCourses && <I.Tick color={'white'} height={'27px'} width={'27px'}/>}
            </S.TickBox>
            <T.C>Only show courses available with my membership</T.C>
          </S.TickBoxWrapper>
        }
        {getInnerContent()}
      </S.ScrollView>
    </S.Container>
  );


  function getInnerContent() {

    const currWin = [0, currOff];
    if (isLoading) return <S.ActivityIndicator />;
    const hasLimitedAccess = showAccessCourses && !userState.isPaid;
    const shownLessons = hasLimitedAccess ? filteredCourses.filter(e => e.isFree) : filteredCourses;
    const currPage = shownLessons?.slice(...currWin);
    const onMore = () => setCurrOff(prev => (prev + 5));

    if (shownLessons?.length === 0) return <S.NoMatches>Unfortunately, there are no courses matching your search! Please update your search criteria and try again.</S.NoMatches>;
    
    return (
      <React.Fragment>
        {currPage?.map(getCourse)}
        {currOff < shownLessons?.length && <S.MoreButton onPress={onMore} name={'SHOW MORE'} />}
      </React.Fragment>
    );
  }


  async function onGetCourses() {

    setIsLoading(true)
    const maybeCache = await AsyncStorage.getItem(c.CACHE_COURSES);
    if (maybeCache && Array.isArray(JSON.parse(maybeCache))) { 
      setCourses(JSON.parse(maybeCache)); 
      setIsLoading(false); 
      setSelectedTags([])
    }
    try {
      const {data} = await API.post('content?courses=true', {noAuth: true});
      setCourses(data);
      setIsLoading(false);

      const writeCache = JSON.stringify(data);
      await AsyncStorage.setItem(c.CACHE_COURSES, writeCache);
    } catch (err) {
      Sentry.captureException(err);
    }
  }

  function getCourse(elm) {

    const subProps = { key: elm?.sys?.id, ...elm };
    return <CourseCard {...subProps} />;
  }


  function filterCourses() {
    setFilteredCourses(getFilteredLessons());

    function getFilteredLessons() {
      const noFilters = selectedTags.length === 0;
      if (noFilters) return courses;
      return courses.filter(filterLessons);
    }

    function filterLessons(lesson) {     
      const lessonTags = lesson.contentfulMetadata.tags.map(tag => tag.name.split(': ')[1]);
      const contentMatch = lessonTags?.some(tag => selectedTags.includes(tag));
      const accessMatch = !showAccessCourses || lesson.isFree || userState.isPaid;
      return contentMatch && accessMatch;
    }
  }
}


const S = {};

S.Container = styled.View`
  position: relative;
  flex: 1;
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

S.MoreButton = styled(TinyButton)`
  margin: 10px auto;
`;

S.TickBox = styled.View`
  background-color: ${p => p.showAccessCourses ? '#77C8C3' : p.theme.bg.due};
  border: ${p => p.showAccessCourses ? 'none' : 'solid 0.5px #C1BBB6'};
  display: flex;
  height: 27px;
  margin-horizontal: 12px;
  width: 27px;
`;

S.TickBoxWrapper = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 10px 0 20px 0;
  padding: 0 5px;
`;

S.NoMatches = styled(T.CMB)`
  padding: 10px 20px;
`