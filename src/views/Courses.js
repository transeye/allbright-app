import React from 'react';
import RN from 'react-native';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Recoil from 'recoil';
import * as Sentry from '@sentry/react-native';

import API from '../utils/API';
import CONTENT_TAGS from '../utils/content-tags';
import * as Atoms from '../atoms';
import * as c from '../constants';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { TinyButton } from '../components/Button';
import CourseCard from '../components/Course.Card';
import Filter from '../components/Filter';
import PromoBanner from '../components/PromoBanner';


export default function Courses(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ searchText, onChangeText ] = React.useState(props.route.params?.search);
  const [ currOff, setCurrOff ] = React.useState(5);
  const [ courses, setCourses ] = React.useState();
  const [ showAccessCourses, setShowAccessCourses ] = React.useState(false);
  const [ selectedTags, setSelectedTags ] = React.useState([]);
  const [ filteredCourses, setFilteredCourses ] = React.useState([]);

  React.useEffect(() => { onGetCourses(); }, []);
  React.useEffect(filterCourses, [searchText, showAccessCourses, courses, selectedTags]);
  React.useEffect(() => {
    const getCourseData = async () => {
      if (props.route.params?.search) {
        onChangeText(props.route.params.search);
        filterCourses();
      }
    };
    getCourseData();
  }, [props.route.params]);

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
        <S.SearchContainer>
          <S.SearchInput onChangeText={onChangeText} value={searchText} />
          {!!searchText && (
            <S.SearchClose onPress={() => onChangeText()}>
              <I.Cross />
            </S.SearchClose>
          )}
        </S.SearchContainer>
        {!userState.isPaid &&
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
      const taggedData = data.map(getContentTags);
      setCourses(taggedData);
      setIsLoading(false);

      const writeCache = JSON.stringify(data);
      await AsyncStorage.setItem(c.CACHE_COURSES, writeCache);
    } catch (err) {
      Sentry.captureException(err);
    }
  }

  function getContentTags(lesson) {
    let newLesson = lesson;
    const lessonTags = lesson.contentfulMetadata.tags.map(tag => tag.name.split(': ')[1]);
    lesson.contentfulMetadata.tags = lessonTags;
    return newLesson;
  }

  function getCourse(elm) {

    const subProps = { key: elm?.sys?.id, ...elm };
    return <CourseCard {...subProps} />;
  }


  function filterCourses() {
    if (!courses) return;
    let unsearchedCourses = courses;
    if (showAccessCourses) unsearchedCourses = unsearchedCourses.filter(lesson => lesson.isFree);
    if (selectedTags.length > 0 ) unsearchedCourses = unsearchedCourses.filter(lesson => lesson.contentfulMetadata?.tags.some(tag => selectedTags.includes(tag)));
    if (!searchText || searchText.length < 3) setFilteredCourses(unsearchedCourses);
    else {
      setIsLoading(true);
      const id = setTimeout(async () => {
        let copy = [...unsearchedCourses];
        copy = copy.filter(isSearchTerm);
        setIsLoading(false);

        RN.unstable_batchedUpdates(() => {
          setFilteredCourses(copy);
          setIsLoading(false);
        });
      }, 100);
      return () => { clearTimeout(id); setIsLoading(false); };
    }

    function isSearchTerm(course) {
      const title = course.lessonName.toLowerCase();
      return title.includes(searchText.toLowerCase());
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

S.SearchContainer = styled.View`
  position: relative;
  padding-bottom: 10px;
`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  placeholder: 'Search Courses...',
}))`
  height: 40px;
  margin-top: 10px;
  margin-horizontal: 15px;
  font-size: 16px;
  border-radius: 5px;
  padding-left: 10px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  border-width: 1px;
`;

S.SearchClose = styled.TouchableOpacity`
  z-index: 1;
  right: 25px;
  top: 17px;
  position: absolute;
  width: 25px;
  height: 25px;
  border-radius: 20px;
  background: ${p => p.theme.bg.overlay};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 15px;
`;

S.MoreButton = styled(TinyButton)`
  margin: 10px auto;
`;

S.TickBox = styled.View`
  background-color: ${p => p.showAccessCourses ? '#77C8C3' : p.theme.bg.overlay};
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
`;