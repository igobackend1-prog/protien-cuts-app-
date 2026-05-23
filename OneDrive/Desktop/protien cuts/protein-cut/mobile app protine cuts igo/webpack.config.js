const createExpoWebpackConfigAsync = require('@expo/webpack-config');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);
  // Allow any URL path to serve index.html — fixes page reload on web
  if (config.devServer) {
    config.devServer.historyApiFallback = true;
  }
  return config;
};
