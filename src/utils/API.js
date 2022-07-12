import axios from 'axios';
import config from '../../config';
import * as firebase from './firebase';

const makeRequest = async (method, path, body, options) => {
  const headers = {...options?.headers};
  if (!options?.noAuth) {
    headers.authorization = `Bearer ${await firebase.getAccessToken()}`;
  }

  return axios({method, url: `${config.BASE_PATH}/api/${path}`, data: body, headers});
};

export default {
  get: (path, options) => makeRequest('get', path, undefined, options),
  post: (path, body, options) => makeRequest('post', path, body, options),
};
