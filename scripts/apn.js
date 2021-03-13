/**
 *  APN
 *
 *
 *  Resources:
 *  - https://docs.expo.io/push-notifications/sending-notifications-custom
 */
const fs = require('fs');
const jwt = require('jsonwebtoken');
const http2 = require('http2');


/**
 *
 *
 *
 */
const TOKEN = '5fbd8eccd33c0d18af01652b172450b58c55ff1f91cf0f25b3400dd496c0b290';


/**
 *
 *
 *
 */
const keyPath = `${__dirname}/AuthKey_5K7WBX7KS5.p8`;
const keyFile = fs.readFileSync(keyPath, 'utf8');


/**
 *
 *
 *
 */
const params = { iss: '37976B27YL', iat: Math.round(new Date().getTime() / 1000) };
const algo = { header: { alg: 'ES256', kid: '5K7WBX7KS5' } };
const authToken = jwt.sign(params, keyFile, algo);


/**
 *
 *
 *  Resources:
 *  - https://nodejs.org/api/http2.html#http2_http2_connect_authority_options_listener
 */
// const PATH = 'https://api.sandbox.push.apple.com';
const PATH = 'https://api.push.apple.com';
const client = http2.connect(PATH);


/**
 *
 *
 *
 */
const opts = {
  ':method': 'POST',
  ':scheme': 'https',
  'apns-topic': 'com.besart.allbright.test',
  ':path': '/3/device/' + TOKEN,
  authorization: `bearer ${authToken}`,
};

const request = client.request(opts);
request.setEncoding('utf8');


/**
 *
 *
 *
 */
const payload = {
  aps: { alert: { title: "\uD83D\uDCE7 You've got mail!", body: 'Hello world! \uD83C\uDF10' } },
  // experienceId: '@yourExpoUsername/yourProjectSlug', // Required when testing in the Expo Go app
};


/**
 *
 *
 *
 */
request.write(JSON.stringify(payload));
request.end();


/**
 *
 *
 *
 */
setTimeout(() => client.close(), 2000);
