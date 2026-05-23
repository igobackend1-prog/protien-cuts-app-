module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
            '@components': './src/components',
            '@screens': './src/screens',
            '@navigation': './src/navigation',
            '@store': './src/store',
            '@api': './src/api',
            '@theme': './src/theme/index',
            '@hooks': './src/hooks',
            '@utils': './src/utils',
            '@types': './src/types/index',
          },
        },
      ],
    ],
  };
};
