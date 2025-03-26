import lineStore from '@/store/lineStore';
import settingStore from '@/store/settingStore';
import { useState } from "react";
import { lineApi, api } from '@/api';
import { stripHtmlTags } from '@/utils/common';
import { getDefaultLineSettingWhenAppRender } from '@/pages/monitoring/component/LineSetting/config';

/**
* @function
* @desc 请求获取ATS通讯状态
*/
export const loadAtsStatus = async () => {
    try {
        const response = await lineApi.atsStatus();
        // const response = await mockApi.atsStatus();
        if (response.code == 200) {
            lineStore.setATSStatus(response.data.status);
        }
    } catch (error) {}
};

/**
 * @function
 * @desc 加载车站执勤数据
 */
export const loadyardDriverStatus = async () => {
    try {
        const response = await lineApi.yardDriverStatus({
        // const response = await mockApi.yardDriverStatus({
        data: {},
        });

        lineStore.setYardDriverStatus(response?.data || {});
    } catch (error) {}
};

/**
 * @function
 * @desc 获取待出发司机
 */
export const loadWaitingDriverStatus = async () => {
    try {
        const response = await lineApi.waitingDriverStatus({
        // const response = await mockApi.waitingDriverStatus({
        data: { line: lineStore.lineCode },
        });

        lineStore.setWaitingDriverStatus(response?.data || {});
    } catch (error) {}
};

/**
* @function
* @desc 加载司机的数据
*/
export const loadVehicleStatus = async () => {
    let data: any = {
    result: [],
    };

    try {
        data = await lineApi.loadVehicleStatus({
            line: lineStore.lineCode,
        });

        const newDriverList = data.data.result.map((item: any) => {
            const value = JSON.parse(item);
            value['key'] = value['driver_act_code'];
            return value;
        });

        // console.log('newDriverList', newDriverList);
        lineStore.setVehicleStatus(newDriverList);
    } catch (error) {}

 // data.data.result = [
 //     "{\"depart_time\":1703055396890,\"recent_site\":31,"+
 //     "\"recent_point\":\"VP_CJNL01_UP\",\"destination\":\"PF_CJNL_DW\",\"driver_act\":\"陈佳敏\",\"train_num_plan\":\"无排班计划\",\"driver_act_code\":\"01070000489\",\"line_code\":\"14\",\"update_time\":1703055396890,\"management_level\":0,\"driver_plan\":\"无排班计划\",\"carriage_code\":\"140011\",\"train_num_act\":\"14001\",\"in_station\":true,\"in_trouble\":false,\"work_status\":\"无排班计划\",\"crew_status\":\"1\","+
 //     "\"direction\":1}"
 //     ]
};

/**
 * @function
 * @desc 加载车站相关状态数据
 */
export const loadStationStatus = async () => {
    try {
        const result = await lineApi.loadStationStatus({
            line: lineStore.lineCode,
        });

        lineStore.setStationStatusList(result.data || []);
    } catch (error) {
        lineStore.setStationStatusList([])
    }
};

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
    });

    console.warn('路径数据检查处理中');
    const result = (response?.data || []).map((item: any) => {
      let { routeEdges, startEdgeId, endEdgeId } = item;
      const { startPlatformCode, endPlatformCode } = item;

      if (startPlatformCode === endPlatformCode) {
        console.error('起始站和终点站一样,严重异常,请检查数据');
      }

      return {
        ...item,
        /** 更新可能修正过的数据 */
        routeEdges,
        startEdgeId,
        endEdgeId,
        /** 字符串转数组 */
        routeEdgeList: routeEdges.split(','),
      };
    });

    console.log('路线关系(处理过后)', result);
    lineStore.setRouteEdgesJson(result);
};

/**
 * @function
 * @desc 加载路线基础数据
 */
export const loadLineBasicData = () => {
    const lineCode = lineStore.lineCode;
    Promise.all([
      lineApi.getLineCircle({ lineCode }),
      lineApi.getLineRoute({ lineCode }),
    ]).then((res) => {
      const [ circleList, routeList ] = res;
      console.log('加载的数据内容', res);

      const nextDrawerStationList = circleList?.data.map((item: any) => {
        return {
          ...item,
          platformCode: item.id
        }
      })

      lineStore.setDrawerStationList(nextDrawerStationList);

      lineStore.setLineBasicData({
        circleList: circleList?.data,
        routeList: routeList?.data,
      })
      
      lineStore.setShowLineChart(true);
    });
};

/**
 * @function
 * @desc 加载发布调令
 */
export const loadElecOrderData = () => {
  lineApi.getElecOrderRecord({
    lineCode: lineStore.lineCode,
  }).then(res => {
    lineStore.setTransferList(res.rows || []);
  });
}

/**
* @function
* @desc 加载列车警告
*/
export const loadEarlyWarning = () => {
    /** 路线数据 */
    lineApi.getEarlyWarning({ lineCode: lineStore.lineCode }).then(res => {
        lineStore.setEarlyWarnList(res?.data || []);
    });
}

/**
* @function
* @desc 加载列车警告
*/
export const loadTaskEarlyWarning = () => {
  /** 面板数据 */
  lineApi.getTaskEarlyWarning({ lineCode: lineStore.lineCode }).then(res => {
    lineStore.setTaskEarlyWarnList(res?.rows || []);
  });
}

/**
 * @function
 * @desc 加载 通知公告
 */

export const loadPublicNotice = () => {
  lineApi.getPublicNotice({ lineCode: lineStore.lineCode }).then(res => {
    const list = (res?.rows || []).map((item: any) => {
      const noticeContent = item.noticeContent ? stripHtmlTags(item.noticeContent) : '';
      return {
        ...item,
        noticeContent
      }
    });
    
    lineStore.setPublicNoticeList(list);
  });
}

/**
 * @function
 * @desc 加载 路线图设置的数据
 */
export const loadLineSetting = () => {
  Promise.all([
    lineApi.atsSwitchStatus(), api.getLineSetting()
  ]).then((res) => {
    const [atsRes, lineSetRes] = res;
    const atsSource = atsRes.data.status;

    if (lineSetRes.data.color) {
      const {
        troubleTrain,
        timeOut,
        version,
        ordinaryRunningTrain,
        ordinaryStopTrain,
        abnormalTrain,
      } = lineSetRes.data.color;
      
      const { customCache } = getDefaultLineSettingWhenAppRender();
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
      });

      /** 更新问题列车颜色 */
      lineStore.setTroubleTrainColor(troubleTrain);
    }
  });
}
