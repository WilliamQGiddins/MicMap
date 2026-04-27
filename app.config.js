const appJson = require("./app.json");

const config = appJson.expo;

const androidAppId = process.env.ADMOB_ANDROID_APP_ID;
const iosAppId = process.env.ADMOB_IOS_APP_ID;
const bannerAndroid = process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID_UNIT_ID;
const bannerIos = process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS_UNIT_ID;

const plugins = (config.plugins || []).filter((plugin) => {
  if (typeof plugin === "string") {
    return plugin !== "react-native-google-mobile-ads";
  }

  return plugin[0] !== "react-native-google-mobile-ads";
});

plugins.push([
  "react-native-google-mobile-ads",
  {
    androidAppId,
    iosAppId,
  },
]);

module.exports = {
  ...config,
  plugins,
  extra: {
    ...(config.extra || {}),
    ads: {
      bannerAndroid,
      bannerIos,
    },
  },
};
