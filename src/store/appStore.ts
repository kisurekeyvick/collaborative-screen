/*
 * @Author: 问治瑄 wikxuan@163.com
 * @Date: 2025-02-05 11:08:38
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-05-27 14:40:59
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

export const appStore = makeAutoObservable<{
  token: string
  setToken: (token: string, needDecrypt?: boolean) => void
  lineCode: string
  updateAppLineCode: (lineCode: string) => void
  troubleTrainColor: string
  setTroubleTrainColor: (color: string) => void
  /** 路线图主题 */
  lineTheme: ILineTheme
  setLineTheme: (lineTheme: ILineTheme) => void
  /** 重新登陆事件 */
  reLoginEvent: IReloginEvent | null
  launchReLogin: (action: string) => void
  clearReLoginEvent: () => void
  /** 退出登录 */
  appLogOut: () => void
  /** 页面发生改变 */
  resizeChange: IResizeChange
  updateResizeChange: () => void
  /** 显示令牌 */
  displayToken: string
  setDisplayToken: (token: string) => void
  clearDisplayToken: () => void
}>({
  displayToken: Storage.get(storageEnum.DISPLAY_TOKEN) || '',
  setDisplayToken(token: string) {
    this.displayToken = token
    Storage.set(storageEnum.DISPLAY_TOKEN, token)
  },
  clearDisplayToken() {
    this.displayToken = ''
    Storage.remove(storageEnum.DISPLAY_TOKEN)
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
    // 清空displayToken，手动实现而不是调用方法
    this.displayToken = ''
    Storage.remove(storageEnum.DISPLAY_TOKEN)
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

export default appStore
