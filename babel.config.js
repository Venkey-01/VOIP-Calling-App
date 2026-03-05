module.exports = function (api) {
    api.cache(true);
    const isProd = process.env.NODE_ENV === 'production';
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            // NOTE: We intentionally do NOT add @babel/plugin-transform-typescript here.
            // babel-preset-expo already includes it. Adding it again causes JSX syntax
            // errors in node_modules packages like expo-linear-gradient that contain
            // JSX in their .js build files.
            //
            // The "IStreamData / QueueCompletionCallback is not declared in Babel's scope
            // tracker" warnings from @cometchat are harmless and can be safely ignored.
            // 'react-native-reanimated/plugin',
            // ...(isProd ? ['transform-remove-console'] : []),
        ],
    };
};
