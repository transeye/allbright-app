import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import Lightbox from '../src/components/Lightbox';


/**
 *
 *
 *
 */
class SearchView extends React.Component {

  /**
   *
   *
   *
   */
  constructor(props) {
    super(props);
    this.state = { marginTop: new Animated.Value(20) };
  }

  /**
   *
   *
   *
   */
  render() {

    return (
      <Animated.View style={[SS.view, {marginTop: this.state.marginTop }]}>
        <TouchableOpacity style={SS.innerView} onPress={this.onClose} />
      </Animated.View>
    );
  }

  /**
   *
   *
   *
   */
  onClose = () => {

    Animated.timing(this.state.marginTop, {
      toValue: 0,
      duration: 300,
    }).start();

    setTimeout(() => {
      this.props.close();
    });
  }
}


/**
 *
 *
 *
 */
export default class SearchLightbox extends React.Component {

  render() {

    const props = {
      springConfig: { tension: 200, friction: 200 },
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      renderContent: () => <SearchView />,
      willClose: () => console.log('willClose'),
      swipeToDismiss: false,
    };

    return (
      <View style={SS.container}>
        <Text>Hello, World!</Text>
        <Lightbox {...props}>
          <View style={SS.innerBox} />
        </Lightbox>
      </View>
    );
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    backgroundColor: 'yellow',
  },
  header: {
    backgroundColor: 'green',
  },
  innerBox: {
    backgroundColor: 'red',
    width: '100%',
    height: 50,
  },
  view: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    // paddingTop: 30,
  },
  innerView: {
    backgroundColor: 'red',
    width: '100%',
    height: 50,
    // marginTop: 20,
  }
});
