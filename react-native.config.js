const push = require('./notifications.json');

const platforms = {
  ...(!push.android && { android: null }),
  ...(!push.ios && { ios: null }),
};

module.exports = {
  dependencies: {
    '@react-native-firebase/app': { platforms },
    '@react-native-firebase/messaging': { platforms },
  },
};
