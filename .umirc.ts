/*
 * @Author: 问治瑄 wikxuan@163.com
 * @Date: 2025-03-20 14:09:26
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-05-12 08:48:57
 * @FilePath: /collaborative-screen/.umirc.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import { defineConfig } from 'umi'
import pkg from './package.json'
const CompressionPlugin = require('compression-webpack-plugin')

export default defineConfig({
  routes: [
    { path: '/', component: '@/pages/login' },
    { path: '/quickLogin', component: '@/pages/login/QuickLogin' },
    { path: '/monitoring', component: '@/pages/monitoring' },
    { path: '/jobaStation', component: '@/pages/jobaStation' },
    { path: '/threeDView', component: '@/pages/threeDView' },
    { path: '/*', component: '@/pages/error' },
  ],
  npmClient: 'pnpm',
  devtool: 'source-map',
  favicons: ['./stFavicon.ico'],
  title: '运营协同中心',
  outputPath: 'dist/collaborative-center',
  // hash: true,
  metas: [{ name: 'version', content: pkg.version || '0.0.0' }],
  base: process.env.NODE_ENV === 'production' ? '/collaborative-center/' : '/',
  publicPath: process.env.NODE_ENV === 'production' ? '/collaborative-center/' : '/',
  chainWebpack: (config) => {
    if (process.env.NODE_ENV === 'production') {
      config.plugin('compression-webpack-plugin').use(CompressionPlugin, [
        {
          test: /\.(svg)$/,
          threshold: 10240,
          deleteOriginalAssets: false,
        },
      ])
    }
  },
  define: {
    'process.env': {
      NODE_ENV: 'development',
      UMI_ENV: 'development',
      PUBLIC_PATH: '/',
      //   PROXY_URL: 'http://52.83.93.153:4189/prod-api', //'https://sc2.microspicy.com:8077/prod-api',
      //   PROXY_URL: 'http://10.10.20.13:4188/prod-api', //'https://sc2.microspicy.com:8077/prod-api', //'http://dev.unint32.com/prod-api'
      PROXY_URL: 'http://172.19.200.24:4188/prod-api',
    },
  },
  proxy: {
    '/prod-api': {
      //   target: 'http://52.83.93.153:4189/prod-api',
      //   target: 'http://10.10.20.13:4188/prod-api',
      target: 'http://172.19.200.24:4188/prod-api',
      changeOrigin: true,
      pathRewrite: { '^/prod-api': '' },
    },
    '/API': {
      // target: 'http://172.19.200.24:54392/API',
      //   target: 'http://10.10.20.13:4188/prod-api',
      target: 'http://172.19.200.24:4188/prod-api',
      changeOrigin: true,
      pathRewrite: { '^/API': '' },
    },
  },
})
