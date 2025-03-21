/*
 * @Author: 问治瑄 wikxuan@163.com
 * @Date: 2025-03-20 14:08:33
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-03-20 14:08:39
 * @FilePath: /collaborative-screen/.umirc.development.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import { defineConfig } from 'umi'

export default defineConfig({
  title: '协同dev环境',
  favicons: ['./favicon.ico'],
  define: {
    'process.env': process.env,
  },
})
