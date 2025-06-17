import lineStore from '@/store/lineStore'
import settingStore from '@/store/settingStore'
import { useState } from 'react'
import { lineApi, api } from '@/api'
import { stripHtmlTags } from '@/utils/common'
import { getDefaultLineSettingWhenAppRender } from '@/pages/monitoring/component/LineSetting/config'
import appStore from '@/store/appStore'
import { Modal } from 'antd'

/**
 * @function
 * @desc 请求获取ATS通讯状态
 */
export const loadAtsStatus = async () => {
  //   if (appStore.displayToken === 'Denied') {
  //     console.log('授权已被拒绝，跳过 ATS 状态加载')
  //     return
  //   }
  try {
    const response = await lineApi.atsStatus()
    if (response.code == 200) {
      lineStore.setATSStatus(response.data.status)
    }
  } catch (error) {}
}

/**
 * @function
 * @desc 加载车站执勤数据
 */
export const loadyardDriverStatus = async () => {
  try {
    const response = await lineApi.yardDriverStatus({
      // const response = await mockApi.yardDriverStatus({
      data: {},
    })

    lineStore.setYardDriverStatus(response?.data || {})
  } catch (error) {}
}

/**
 * @function
 * @desc 获取待出发司机
 */
export const loadWaitingDriverStatus = async () => {
  try {
    const response = await lineApi.waitingDriverStatus({
      // const response = await mockApi.waitingDriverStatus({
      data: { line: lineStore.lineCode },
    })

    lineStore.setWaitingDriverStatus(response?.data || {})
  } catch (error) {}
}

/**
 * @function
 * @desc 加载司机的数据
 */
/**
 * @function
 * @desc 加载司机的数据
 */
export const loadVehicleStatus = async () => {
  let data: any = {
    result: [],
  }
  try {
    // 先检查网络连接状态
    const heartbeatResponse = await api.getDisplayHeartBeat()
    if (heartbeatResponse.code === 301) {
      if (!window['__NETWORK_ERROR_SHOWN__']) {
        Modal.error({
          title: '网络连接中断',
          content: '网络连接已断开，请检查您的网络连接并刷新页面。',
          okText: '刷新页面',
          centered: true,
          onOk: () => {
            window.location.reload()
          },
        })

        window['__NETWORK_ERROR_SHOWN__'] = true

        // 30秒后重置标志，允许再次显示提示
        setTimeout(() => {
          window['__NETWORK_ERROR_SHOWN__'] = false
        }, 30000)
      }
      return // 中断后续处理
    }
    // 网络正常，继续加载车辆状态
    data = await lineApi.loadVehicleStatus({
      line: lineStore.lineCode,
    })
    const newDriverList = data.data.result.map((item: any) => {
      const value = JSON.parse(item)
      value['key'] = value['driver_act_code']
      return value
    })
    lineStore.setVehicleStatus(newDriverList)
  } catch (error) {
    // 处理请求异常
    console.error('加载车辆状态失败:', error)
    // 如果是网络错误，也可以显示相同的提示
    if (error.message && error.message.includes('network') && !window['__NETWORK_ERROR_SHOWN__']) {
      Modal.error({
        title: '网络连接中断',
        content: '网络连接已断开，请检查您的网络连接并刷新页面。',
        okText: '刷新页面',
        centered: true,
        onOk: () => {
          window.location.reload()
        },
      })

      window['__NETWORK_ERROR_SHOWN__'] = true

      // 30秒后重置标志
      setTimeout(() => {
        window['__NETWORK_ERROR_SHOWN__'] = false
      }, 30000)
    }
  }
}

/**
 * @function
 * @desc 加载车站相关状态数据
 */
export const loadStationStatus = async () => {
  try {
    const result = await lineApi.loadStationStatus({
      line: lineStore.lineCode,
    })

    lineStore.setStationStatusList(result.data || [])
  } catch (error) {
    lineStore.setStationStatusList([])
  }
}

/**
 * @function
 * @desc 加载站台和路线关系
 */
export const loadStationRouteRelation = async () => {
  const response = await lineApi.getLineRouteEdges({
    // const response = await mockApi.getLineRouteEdges({
    data: {
      lineCode: lineStore.lineCode,
    },
  })

  console.warn('路径数据检查处理中')
  const result = (response?.data || []).map((item: any) => {
    let { routeEdges, startEdgeId, endEdgeId } = item
    const { startPlatformCode, endPlatformCode } = item

    if (startPlatformCode === endPlatformCode) {
      console.error('起始站和终点站一样,严重异常,请检查数据')
    }

    return {
      ...item,
      /** 更新可能修正过的数据 */
      routeEdges,
      startEdgeId,
      endEdgeId,
      /** 字符串转数组 */
      routeEdgeList: routeEdges.split(','),
    }
  })

  //   console.log('路线关系(处理过后)', result)
  lineStore.setRouteEdgesJson(result)
}

/**
 * @function
 * @desc 加载路线基础数据
 */
export const loadLineBasicData = () => {
  const lineCode = lineStore.lineCode
  Promise.all([lineApi.getLineCircle({ lineCode }), lineApi.getLineRoute({ lineCode })]).then((res) => {
    const [circleList, routeList] = res
    // console.log('加载的数据内容', res)

    const nextDrawerStationList = circleList?.data.map((item: any) => {
      return {
        ...item,
        platformCode: item.id,
      }
    })

    lineStore.setDrawerStationList(nextDrawerStationList)

    lineStore.setLineBasicData({
      circleList: circleList?.data,
      routeList: routeList?.data,
    })

    lineStore.setShowLineChart(true)
  })
}

/**
 * @function
 * @desc 加载发布调令
 */
export const loadElecOrderData = () => {
  lineApi
    .getElecOrderRecord({
      lineCode: lineStore.lineCode,
    })
    .then((res) => {
      lineStore.setTransferList(res.rows || [])
    })
}

/**
 * @function
 * @desc 加载列车警告
 */
export const loadEarlyWarning = () => {
  /** 路线数据 */
  lineApi.getEarlyWarning({ lineCode: lineStore.lineCode }).then((res) => {
    lineStore.setEarlyWarnList(res?.data || [])
  })
}

/**
 * @function
 * @desc 加载列车警告
 */
export const loadTaskEarlyWarning = () => {
  /** 面板数据 */
  lineApi.getTaskEarlyWarning({ lineCode: lineStore.lineCode }).then((res) => {
    lineStore.setTaskEarlyWarnList(res?.rows || [])
  })
}

/**
 * @function
 * @desc 加载 通知公告
 */

export const loadPublicNotice = () => {
  lineApi.getPublicNotice({ lineCode: lineStore.lineCode }).then((res) => {
    const list = (res?.rows || []).map((item: any) => {
      const noticeContent = item.noticeContent ? stripHtmlTags(item.noticeContent) : ''
      return {
        ...item,
        noticeContent,
      }
    })

    lineStore.setPublicNoticeList(list)
  })
}

/**
 * @function
 * @desc 加载 路线图设置的数据
 */
export const loadLineSetting = () => {
  Promise.all([lineApi.atsSwitchStatus(), api.getLineSetting()]).then((res) => {
    const [atsRes, lineSetRes] = res
    const atsSource = atsRes.data.status

    if (lineSetRes.data.color) {
      const { troubleTrain, timeOut, version, ordinaryRunningTrain, ordinaryStopTrain, abnormalTrain } =
        lineSetRes.data.color

      const { customCache } = getDefaultLineSettingWhenAppRender()
      settingStore.setLineSetting({
        customCache,
        httpCache: {
          atsSource,
          timeOut,
          version,
          normalColor: ordinaryRunningTrain,
          stopColor: ordinaryStopTrain,
          delayColor: abnormalTrain,
        },
      })

      /** 更新问题列车颜色 */
      lineStore.setTroubleTrainColor(troubleTrain)
    }
  })
}
