/*
 * @Author: 问治瑄 wikxuan@163.com
 * @Date: 2025-02-05 11:08:38
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-06-04 17:41:02
 * @FilePath: /collaborative-screen/src/store/appStore.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
import { makeAutoObservable, runInAction } from 'mobx'
import { storageEnum } from '@/service/enum/storageEnum'
import { Storage } from '@/utils/storage'
import { getInitLineThemeStyle, IFormValue, getInitFormValue } from '@/pages/monitoring/component/LineSetting/config'
import { decryptRSA, encryptRSA } from '@/utils/dataVJsencryptUtil'
import { Env } from '@/api/env'

export interface ILineTheme {
  themeType: string
  monitorBgStyle: any
  monitorTopSideColor: any
  monitorTopCenterColor: any
  monitorRightSwitch: {
    select: any
    unSelect: any
  }
  dataVLineColor: {
    BorderBox13: any
    LineDecoration11: any
  }
  [key: string]: any
}

export interface IReloginEvent {
  time: Number
  action: string
  [key: string]: any
}

export interface IResizeChange {
  time: number
  [key: string]: any
}

export type ICollaborativeChart = 'LINE' | 'STATION' | 'THREED'
export type AuthStatus = 'Denied' | null
// 在 appStore 定义前添加初始化状态检查
const APP_STORE_INITIALIZED = 'APP_STORE_INITIALIZED'
let initializing = false

function ensureStoreInitialized() {
  if (initializing) return false

  try {
    initializing = true
    // 检查初始化状态
    const lastInit = Storage.get(APP_STORE_INITIALIZED)
    const now = Date.now()

    if (lastInit && now - lastInit < 500) {
      console.warn('AppStore 初始化过于频繁，可能导致状态不稳定')
    }

    Storage.set(APP_STORE_INITIALIZED, now)
    return true
  } finally {
    initializing = false
  }
}

// 确保初始化成功后再创建 store
let appStore: ReturnType<typeof makeAutoObservable> | undefined

if (ensureStoreInitialized()) {
  // 现有的 appStore 创建代码
  appStore = makeAutoObservable<{
    token: string
    setToken: (token: string, needDecrypt?: boolean) => void
    lineCode: string
    updateAppLineCode: (lineCode: string) => void
    troubleTrainColor: string
    setTroubleTrainColor: (color: string) => void
    // 路线图主题
    lineTheme: ILineTheme
    setLineTheme: (lineTheme: ILineTheme) => void
    // 重新登陆事件
    reLoginEvent: IReloginEvent | null
    launchReLogin: (action: string) => void
    clearReLoginEvent: () => void
    // 退出登录
    appLogOut: () => void
    // 页面发生改变
    resizeChange: IResizeChange
    updateResizeChange: () => void
    // 显示令牌
    displayToken: string
    setDisplayToken: (token: string) => void
    clearDisplayToken: () => void
    // 授权状态
    authStatus: AuthStatus
    setAuthStatus: (status: AuthStatus) => void
    clearAuthStatus: () => void
    isDenied: () => boolean
  }>({
    authStatus: (Storage.get(storageEnum.COLLABORATIVE_STATUS) as AuthStatus) || null,
    setAuthStatus(status: AuthStatus) {
      this.authStatus = status
      if (status === 'Denied') {
        Storage.set(storageEnum.COLLABORATIVE_STATUS, status)
      } else {
        Storage.remove(storageEnum.COLLABORATIVE_STATUS)
      }
    },
    clearAuthStatus() {
      this.authStatus = null
      Storage.remove(storageEnum.COLLABORATIVE_STATUS)
    },
    isDenied() {
      return this.authStatus === 'Denied' || this.displayToken === 'Denied'
    },

    displayToken: Storage.get(storageEnum.COLLABORATIVE_TOKEN) || '',
    setDisplayToken(token: string) {
      this.displayToken = token
      Storage.set(storageEnum.COLLABORATIVE_TOKEN, token)
    },
    clearDisplayToken() {
      this.displayToken = ''
      Storage.remove(storageEnum.COLLABORATIVE_TOKEN)
    },
    token: Storage.get(storageEnum.TOKEN) || '',
    setToken(token: string, needDecrypt: boolean = false) {
      if (needDecrypt && token) {
        /**
         * @desc 设置needDecrypt为true，支持token解码
         */
        const decryptToken = decryptRSA(decodeURIComponent(token)) as string
        this.token = decryptToken
        Storage.set(storageEnum.TOKEN, decryptToken)
      } else {
        this.token = token
        Storage.set(storageEnum.TOKEN, token)
      }
    },
    /** 路线 */
    lineCode: Storage.get(storageEnum.CURRENTLINECODE) || Env.defaultLineCode,
    /** 更新lineCode至全局配置 */
    updateAppLineCode(lineCode: string) {
      this.lineCode = lineCode
      Storage.set(storageEnum.CURRENTLINECODE, lineCode)
    },
    /** 问题列车颜色 */
    troubleTrainColor: '',
    setTroubleTrainColor(color: string) {
      this.troubleTrainColor = color
    },
    /** 路线主题 */
    lineTheme: getInitLineThemeStyle(),
    setLineTheme(lineTheme) {
      this.lineTheme = lineTheme
    },
    /** 重新登陆事件 */
    reLoginEvent: null,
    launchReLogin(action: string) {
      this.reLoginEvent = {
        time: Date.now(),
        action,
      }
    },
    clearReLoginEvent() {
      this.reLoginEvent = null
    },
    /** 退出登录 */
    appLogOut() {
      Storage.remove(storageEnum.USERINFO)
      Storage.remove(storageEnum.TOKEN)
      Storage.remove(storageEnum.PERMISSIONLINELIST)
      // 清空displayToken和authStatus
      this.displayToken = ''
      Storage.remove(storageEnum.COLLABORATIVE_TOKEN)
      this.authStatus = null
      Storage.remove(storageEnum.COLLABORATIVE_STATUS)
    },

    /** 页面发生改变 */
    resizeChange: {
      time: 0,
    },
    updateResizeChange() {
      this.resizeChange = {
        time: Date.now(),
      }
    },
  })
}

export default appStore
