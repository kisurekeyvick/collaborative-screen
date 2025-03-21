/*
 * @Author: 问治瑄 wikxuan@163.com
 * @Date: 2025-03-20 14:08:53
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-03-20 14:08:59
 * @FilePath: /collaborative-screen/.umirc.production.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import { defineConfig } from 'umi'

export default defineConfig({
  title: '运营协同中心',
  favicons: ['./stFavicon.ico'],
  define: {
    'process.env': process.env,
  },
})
