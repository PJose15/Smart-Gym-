// Retain the Node preset for the service suites and exercise real RN elements here.
module.exports = {
  projects: ['ios', 'android'].map((platform) => {
    const { watchPlugins, ...preset } = require('jest-expo/' + platform + '/jest-preset');
    const transform = Object.values(preset.transform).find(
      (value) => Array.isArray(value) && value[0] === 'babel-jest',
    );
    transform[1].presets = [require.resolve('babel-preset-expo')];
    return {
      ...preset,
      displayName: platform,
      testMatch: ['<rootDir>/native-tests/**/*.nativecheck.tsx'],
      transformIgnorePatterns: [
        '/node_modules/(?!\\.pnpm/|((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/|@react-navigation/|react-native-svg)',
      ],
    };
  }),
};
