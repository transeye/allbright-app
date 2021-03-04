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

  React.useEffect(() => { onMountUpdate(); }, []);

  return (
    <Context.Provider>
      {props.children}
    </Context.Provider>
  );

  /**
   *
   *
   *
   */
  async function onMountUpdate() {}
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
