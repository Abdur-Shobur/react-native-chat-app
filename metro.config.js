const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Add resolver configuration for socket.io-client
config.resolver.alias = {
	...config.resolver.alias,
	'socket.io-client': 'socket.io-client/dist/socket.io.js',
};

module.exports = withNativeWind(config, { input: './app/global.css' });
