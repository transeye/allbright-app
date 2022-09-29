import React from 'react';
import { useColorScheme, Modal } from 'react-native';
import styled from 'styled-components/native';
import DeviceInfo from 'react-native-device-info';

import * as I from './Icons';
import * as theme from './Theme';
import * as T from './Typography';
import Button, { TinyButton } from './Button';

const NOTCH = DeviceInfo.hasNotch();


export default function Filter(props) {

  const currTheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [ isOpen, setIsOpen ] = React.useState(false);

  return (
    <>
      <S.Button background={theme[currTheme].colours.pillTeal} onPress={() => setIsOpen(true)} window={window}>
        <T.CM colour={theme.colours.charcoal}>Filter</T.CM>
        <S.IconWrapper>
          {props.value?.length !== 0 && <S.Circle />}
          <I.Filter color={theme.colours.charcoal}/>
        </S.IconWrapper>
      </S.Button>
      {isOpen && <FilterModal/>}
    </>
  );


  function FilterModal() {

    const [ currentSelected, setCurrentSelected ] = React.useState(props.value);
    const [ searchText, setSearchText ] = React.useState('');

    return (
      <Modal animationType={'slide'}>
        <S.Container>
          <S.InnerTop>
            <S.SearchInput onChangeText={(e) => setSearchText(e)} value={searchText}/>
            <S.TinyButton name={'Clear'} onPress={() => {setCurrentSelected([]); setSearchText('');}} />
            <S.TouchClose onPress={() => setIsOpen(false)}>
              <I.Cross size={32} />
            </S.TouchClose>
          </S.InnerTop>
          <S.ScrollView>
            {getOptions()}
          </S.ScrollView>
          <S.InnerBottom>
            <Button
              onPress={() => {props.onSelect(currentSelected); setIsOpen(false);}}
              name={'Show results'}
            />
          </S.InnerBottom>
        </S.Container>
      </Modal>
    );


    function getOptions() {

      const term = searchText.toLowerCase();
      const options = {...props.list};

      for (const [category, items] of Object.entries(options)) {
        options[category] = items.filter(byIncludedInSearch);
      }

      const allResultsEmpty = Object.entries(options).filter(category => category[1].length > 0).length === 0;

      if (allResultsEmpty) return noMatches();

      return Object.entries(options).map(getCategory);

      function byIncludedInSearch(elm) {
        const word = elm.toLowerCase();
        const isIncludedInSearch =  word.includes(term);
        return !searchText || isIncludedInSearch;
      }
    }


    function noMatches() {

      return (
        <S.CategorySection>
          <S.Hint>Nothing matched your search</S.Hint>
        </S.CategorySection>
      );
    }


    function getCategory(category) {

      const [categoryTitle, categoryOptions] = category;

      const sentenceCaseTitle = categoryTitle.split(/(?=[A-Z])/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

      if (categoryOptions.length === 0) return;

      return (
        <>
          <S.CategorySection key={categoryTitle}>
            <S.CategoryTitle>{sentenceCaseTitle}</S.CategoryTitle>
            <S.PillsContainer>
              {categoryOptions.map(getOption)}
            </S.PillsContainer>
          </S.CategorySection>
          <S.Line/>
        </>
      );
    }


    function getOption(option) {

      const isSelected = currentSelected.length > 0 && currentSelected.includes(option);

      const onPress = () => {
        if (isSelected) {
          setCurrentSelected(currentSelected.filter(e => e !== option));
        } else {
          setCurrentSelected([...new Set([...currentSelected, option])]);
        }
        setSearchText('');
      };

      const pillProps = {
        key: option,
        isSelected,
        onPress,
      };


      return (
        <S.Pill {...pillProps}>
          <T.CM weight={'bold'} colour={isSelected ? theme.colours.charcoal : ''}>{option}</T.CM>
        </S.Pill>
      );
    }
  }
}


const S = {};

S.Button = styled(Button)`
  position: absolute;
  bottom: 15px;
  z-index: 1;
  width: 110px;
  height: 40px;
  padding: 3px 0 0 0;
  align-self: center;
`;

S.IconWrapper = styled.View`
  position: relative;
  margin-left: 3px;
  margin-top: -2px
`;

S.Circle = styled.View`
  position: absolute;
  z-index: 2;
  width: 12px;
  height: 12px;
  border-radius: 10px;
  background: ${p => p.theme.colours.turquoise};
  top: 2px;
  right: 0px;
`;

S.Container = styled.View`
  flex: 1;
  padding-top: ${NOTCH ? 40 : 20}px;
  background: ${p => p.theme.bg.card};
`;

S.InnerTop = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 65px;
  padding: 0px 15px;
  border-bottom-width: 0.5px;
  border-color: ${p => p.theme.bg.overlay};
`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  placeholder: 'Search...',
}))`
  height: 40px;
  margin-top: 10px;
  margin-horizontal: 15px;
  font-size: 20px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
`;

S.TinyButton = styled(TinyButton)`
  margin-left: auto;
  margin-right: 10px;
`;

S.TouchClose = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.overlay};
  width: 35px;
  height: 35px;
  border-radius: 20px;
`;

S.ScrollView = styled.ScrollView.attrs(() => ({
  contentContainerStyle: [{
    paddingHorizontal: 15,
  }],
}))`
`;

S.CategorySection = styled.View`
  padding: 0 0 15px 0;
`;

S.CategoryTitle = styled(T.H4)`
  font-weight: 500;
  margin: 15px 0 15px 5px;
`;

S.PillsContainer = styled.View`
  width: 100%;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
`;

S.Pill = styled.TouchableOpacity`
  height: 35px;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.bg.overlay};
  border-radius: 50px;
  display: flex;
  margin: 0 5px 8px 0;
  padding: 0 15px;
  ${p => p.isSelected && `
    background: ${p.theme.colours.pillTeal};
    font-weight: 500;
    }
  `}
`;

S.Line = styled.View`
  width: 100%;
  height: 1px;
  background: ${p => p.theme.bg.overlay};
`;

S.Hint = styled(S.CategoryTitle)`
  margin: 20px 0 0 10px;
  opacity: 0.6;
`;

S.InnerBottom = styled.View`
  margin-top: auto;
  height: ${NOTCH ? 90 : 70}px;
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-start;
  padding: 10px 15px;
  border-top-width: 0.5px;
  border-color: ${p => p.theme.bg.overlay};
  background: ${p => p.theme.bg.overlay};
`;
