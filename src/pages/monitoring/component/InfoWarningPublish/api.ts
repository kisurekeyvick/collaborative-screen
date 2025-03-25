import { api } from '@/api'
import { Diff } from '@/utils/interface'

/*
 * @Author: 问治瑄 wikxuan@163.com
 * @Date: 2025-03-25 09:42:06
 * @LastEditors: 问治瑄 wikxuan@163.com
 * @LastEditTime: 2025-03-25 09:43:28
 * @FilePath: /collaborative-screen/src/pages/monitoring/component/InfoWarningPublish/api.ts
 * @Description:
 *
 * Copyright (c) 2025 by ${git_name_email}, All Rights Reserved.
 */
export interface IPromiseData {
  type:
    | 'RunningPlan'
    | 'DutyList'
    | 'Overview'
    | 'EquipmentStatus'
    | 'kpi'
    | 'monthlyMileage'
    | 'mileageToday'
    | 'workTimeToday'
    | 'dutyToday'
    | 'trainToday'
    | 'warning'
    | 'produceRate'
    | 'distribution'
    | 'todayValue'
    | 'driverMileageRank'
    | 'driverTrain'
    | 'produceRateMonthly'
    | 'error'
    | 'notice'
    | 'tdAssessment'
  value: any
}
export type Assign<T extends object, U extends object, I = Diff<T, U> & U> = Pick<I, keyof I>

export interface IResponse {
  runningPlan: {
    runningPlanName: string
  }
  dutyList: Array<{
    dutyName: string
    onDuty: boolean
    teamLeader: string
    teamName: string
  }>
  dutyToday: {
    dutyTodayList: Array<{
      teamName: string
      memberCount: number
    }>
  }
}
export const loadDutyList = (): Promise<
  Assign<
    IPromiseData,
    {
      value: IResponse['dutyList']
    }
  >
> => {
  return new Promise((resolve, reject) => {
    api
      .getDutyList()
      .then((res) => {
        if (Number(res.code) === 200) {
          resolve({
            value: res.data.dutyList,
            type: 'DutyList',
          })
        }
      })
      .catch((error) => {
        resolve({
          type: 'error',
          value: error,
        })
      })
  })
}
