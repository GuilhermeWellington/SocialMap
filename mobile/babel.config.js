module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
      function () {
        return {
          visitor: {
            MetaProperty(path) {
              path.replaceWithSourceString('({})');
            },
          },
        };
      },
    ],
  };
};
