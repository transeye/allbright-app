import React from 'react';


/**
 *
 *
 *
 */
const Context = React.createContext({});


/**
 *
 *
 *
 */
function Provider(props) {

  return (
    props.children
  );
}


/**
 *
 *
 *
 */
export {
  Context,
  Provider
};
