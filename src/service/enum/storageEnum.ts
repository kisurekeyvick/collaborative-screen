/*
 * @Author: 问治瑄 wikxuan@163.com
 * @Date: 2025-02-05 11:08:38
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-06-04 18:20:54
 * @FilePath: /collaborative-screen/src/service/enum/storageEnum.ts
 * @Description: COLLABORATIVE_TOKEN
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
export enum storageEnum {
  /** token */
  TOKEN = 'COLLABORATIVE_CENTER_TOKEN',
  /** refreshToken */
  REFRESHTOKEN = 'COLLABORATIVE_CENTER_REFRESHTOKEN',
  /** 用户信息 */
  USERINFO = 'COLLABORATIVE_CENTER_USERINFO',
  /** 当前登录人所拥有的权限 */
  PERMISSIONLINELIST = 'COLLABORATIVE_CENTER_PERMISSIONLINELIST',
  /** 路线中的列出 展示类型 */
  LINETRAINNUMSHOW = 'COLLABORATIVE_CENTER_LINETRAINNUMSHOW',
  /** 当前选中的路线 */
  CURRENTLINECODE = 'COLLABORATIVE_CENTER_CURRENTLINECODE',
  /** 缓存路线设置信息【数据源自用户自己个性化设置，不会涉及HTTP请求】*/
  CACHELINESETTING = 'COLLABORATIVE_CENTER_CUSTOM_CACHELINESETTING',
  /** 缓存路线设置信息【数据源自用户通过接口存储获取， 涉及HTTP请求】*/
  HTTPCACHELINESETTING = 'COLLABORATIVE_CENTER_HTTP_CACHELINESETTING',

  /** 应急事件信息 */
  EmergencyEvent = 'COLLABORATIVE_CENTER_EMERGENCYEVENT',
  /** 应急处置建议 */
  EmergencySuggestion = 'COLLABORATIVE_CENTER_EMERGENCYSUGGESTION',
  /** 发布调令 */
  InfoPublishTransfer = 'COLLABORATIVE_CENTER_INFOPUBLISHTRANSFER',
  /** 公告与通知 */
  InfoPublicNotice = 'COLLABORATIVE_CENTER_INFOPUBLICNOTICE',
  /** 警告与发布信息 */
  InfoWarningPublish = 'COLLABORATIVE_CENTER_INFOWARNINGPUBLISH',
  COLLABORATIVE_TOKEN = 'COLLABORATIVE_TOKEN',
  COLLABORATIVE_STATUS = 'COLLABORATIVE_STATUS',
}

export enum storageEnumDefaultValue {
  /**
   * 【注】默认值，只能用于赋值给localStorage用的
   * 用途：列车超时时间(单位：秒)
   * */
  DEFAULTTRAINTIMEOUT = 30,
}
