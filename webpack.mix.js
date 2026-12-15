const mix = require('laravel-mix');

/*
 |--------------------------------------------------------------------------
 | Mix Asset Management
 |--------------------------------------------------------------------------
 |
 | Mix provides a clean, fluent API for defining some Webpack build steps
 | for your Laravel application. By default, we are compiling the Sass
 | file for the application as well as bundling up all the JS files.
 |
 */

mix.react('resources/js/app.js', 'public/js')
    .sass('resources/sass/app.scss', 'public/css')
    .override((config) => {
        // Remove Laravel Mix 5's default VueLoaderPlugin since this app uses React only.
        config.plugins = config.plugins.filter(
            (plugin) => plugin && plugin.constructor && plugin.constructor.name !== 'VueLoaderPlugin'
        );
        config.module.rules = config.module.rules.filter(
            (rule) => String(rule.test) !== String(/\.vue$/)
        );
    });
