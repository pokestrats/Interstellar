self.__uv$config = {
    prefix: '/a/',
    bare: '/o/',
    encodeUrl:  Ultraviolet.codec.xor.encode,
    decodeUrl: Ultraviolet.codec.xor.decode,
    handler: '/m/handler.js?v=5',
    bundle: '/m/bundle.js?v=5',
    config: '/m/config.js?v=5',
    sw: '/m/sw.js?v=5',
    construct: function (_ctx, type) {
        if (type !== 'window' && type !== 'worker') return;

        var userAgent =
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';
        var brands = [
            { brand: 'Chromium', version: '122' },
            { brand: 'Google Chrome', version: '122' },
            { brand: 'Not(A:Brand', version: '24' },
        ];
        var fullVersionList = [
            { brand: 'Chromium', version: '122.0.0.0' },
            { brand: 'Google Chrome', version: '122.0.0.0' },
            { brand: 'Not(A:Brand', version: '24.0.0.0' },
        ];

        var defineNavigatorValue = function (property, value) {
            var descriptor = {
                configurable: true,
                get: function () {
                    return value;
                },
            };

            try {
                Object.defineProperty(self.navigator, property, descriptor);
            } catch (_error) {
                try {
                    Object.defineProperty(Object.getPrototypeOf(self.navigator), property, descriptor);
                } catch (_ignored) {}
            }
        };

        var userAgentData = {
            brands: brands,
            mobile: false,
            platform: 'Windows',
            getHighEntropyValues: function (hints) {
                var values = {
                    architecture: 'x86',
                    bitness: '64',
                    brands: brands,
                    formFactors: ['Desktop'],
                    fullVersionList: fullVersionList,
                    mobile: false,
                    model: '',
                    platform: 'Windows',
                    platformVersion: '10.0.0',
                    uaFullVersion: '122.0.0.0',
                    wow64: false,
                };
                var result = {
                    brands: brands,
                    mobile: false,
                    platform: 'Windows',
                };

                for (var index = 0; index < (hints || []).length; index++) {
                    var hint = hints[index];
                    if (hint in values) result[hint] = values[hint];
                }

                return Promise.resolve(result);
            },
            toJSON: function () {
                return {
                    brands: brands,
                    mobile: false,
                    platform: 'Windows',
                };
            },
        };

        defineNavigatorValue('userAgent', userAgent);
        defineNavigatorValue('appVersion', userAgent.replace(/^Mozilla\//, ''));
        defineNavigatorValue('platform', 'Win32');
        defineNavigatorValue('vendor', 'Google Inc.');
        defineNavigatorValue('productSub', '20030107');
        defineNavigatorValue('userAgentData', userAgentData);
    },
};
