import { useRequest, IRequestParmas, IBlobParams } from '@/service/http';
import { getLastSelectedLineCode } from '@/pages/monitoring/component/LineSelect/lineConfig';

/** 默认配置 */
const getDefaultParams = () => ({
    lineCode: getLastSelectedLineCode(),
  });
  
  export const api = {
    /** 存储路线图设置的数据 */
    saveLineSetting: (params: Partial<IRequestParmas> = {}) => {
      const data = params.data || {};
      Object.assign(params, {
        url: `/prod-api/position/display/displayColor`,
        method: 'PUT',
        data: {
          ...getDefaultParams(),
          ...data,
        },
      });
      return useRequest(params);
    },
    /** 加载路线图设置的数据 */
    // getTrainDisplaySetting
    getLineSetting: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/displaySetting`,
        method: 'GET',
        data: {
          line: getDefaultParams().lineCode,
        },
      });
      return useRequest(params);
    },
    //   获取部门id
    getDeptId: (params: Partial<IRequestParmas> = {}) => {
      const data = params.data || {};
      Object.assign(params, {
        url: `/prod-api/system/dept/treeSelectWithoutUser`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
          ...data,
        },
      });
      return useRequest(params);
    },
  
    /** 【用户】 获取验证码 */
    getLoginCode: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/code`,
        method: 'GET',
      });
      return useRequest(params);
    },
    /** 获取用户信息 */
    loadUserInfo: (params: Partial<IRequestParmas> = {}) => {
      // return request<BaseResponse<any>>({
      //     url: '/prod-api/position/display/driverStatus',
      //     method: 'GET',
      //     data: data
      // });
      Object.assign(params, {
        url: `/prod-api/position/display/driverStatus`,
        method: 'GET',
        data: params.data,
      });
      return useRequest(params);
    },
    userLinePermission: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/line/list`,
        method: 'GET',
        data: {
          // ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 【用户】 登录 */
    postLogin: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/auth/login`,
        method: 'POST',
        data: {
          ...params,
        },
      });
      return useRequest(params);
    },
    /** 今日运行图 */
    getRunningPlan: (params: Partial<IRequestParmas> = {}) => {
      const data = params.data || {};
      Object.assign(params, {
        url: `/prod-api/position/display/runningPlan`,
        method: 'GET',
        data: {
          ...data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    //   运行图basicData/runningPlanUse/selectTiRunningPlanUse
    getRunningPlanUse: (params: Partial<IRequestParmas> = {}) => {
      const data = params.data || {};
      Object.assign(params, {
        url: `/prod-api/basicData/runningPlanUse/selectTiRunningPlanUseToDay`,
        method: 'GET',
        data: {
          ...data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    //   获取设备详情
    getDeviceDetails: (params: Partial<IRequestParmas> = {}) => {
      const data = params.data || {};
      Object.assign(params, {
        url: `/prod-api/system/ledger/simpleInfo`,
        method: 'GET',
        data: {
          ...data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
  
    /** 今日当班 */
    getDutyList: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/dutyList`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 线路概况 */
    getOverview: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/overview`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 设备状态 */
    getEquipmentStatus: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/equipmentStatus`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 考核指标 */
    getKpi: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/kpi`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 月人均开行里程 */
    getMonthlyMileage: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/monthlyMileage`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 今日开行 */
    getMileageToday: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/mileageToday`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 今日工时 */
    getWorkTimeToday: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/workTimeToday`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 今日当班 */
    getDutyToday: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/dutyToday`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 今日列车 */
    getTrainToday: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/trainToday`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 异常警告 */
    getWarning: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/warning`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 司机生产率 */
    getProduceRate: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/produceRate`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 月度 司机生产率 */
    getProduceRateMonthly: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/produceRateMonthly`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 司机位置分布 */
    getDistribution: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/distribution`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 司机开行里程排名 */
    getDriverMileageRank: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/driverMileageRank`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 用车数/用人数 */
    getDriverAndTrainCount: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/driverAndTrainCount`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 大屏幕通知公告置顶查询 */
    getAnnouncementList: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/notice/pinnedToTopList`,
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // 获取组织架构
    getDeptTree: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/system/dept/treeselect`,
        method: 'GET',
        data: {
          ...params.data,
        },
      });
      return useRequest(params);
    },
    /** 从通知公告中获取富文本内容 */
    getLatestAnnouncementFromList: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/notice/${params?.data?.id}`,
        method: 'GET',
        data: {
          // ...params.data,
          // ...getDefaultParams()
        },
      });
      return useRequest(params);
    },
    /** 考核指标：有责事故相关的接口 */
    getTdAssessmentIndex: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/tdAssessmentIndex/lastYearCounting`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // /task/iosPushLog/list
    listIosPushLog: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/iosPushLog/list`,
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // '/position/trainCheckDepart/list
    listDepartCheckPlan: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: '/prod-api/position/departCheckPlan/list',
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // 查询站场信息列表/basicData/station/list
    listStation: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/station/list`,
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // task/earlyWarn/list
    listEarlyWarn: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/earlyWarn/list`,
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // prod-api/basicData/platform/list站台查询
    listPlatform: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/platform/list`,
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
  
    // /position/mileage/list
    listMileage: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/mileage/list`,
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // task/notice/list
    listNotice: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/notice/listForManager`,
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // /prod-api/system/online/list
    listOnline: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/system/online/list`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // 字典export function getDicts(dictType) {
    //   return request({
    //     url: '/system/dict/data/type/' + dictType,
    //     method: 'get'
    //   })
  
    // }
    getDicts: (params: Partial<IRequestParmas> = {}) => {
      const data = params.data || {};
      Object.assign(params, {
        url: `/prod-api/system/dict/data/type/${data.dictType}`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
          ...data,
        },
      });
      return useRequest(params);
    },
    getUserInfo: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/system/user/getInfo`,
        method: 'GET',
        data: {
          // ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
  };
  
  export const lineApi = {
    /** 获取 发布调令 */
    getElecOrderRecord: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/elecOrderRecord/list`,
        method: 'POST',
        data: {
          ...getDefaultParams(),
          ...params.data,
        },
      });
      return useRequest(params);
    },
    newCycle: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/trainTracking/newCycle`,
        method: 'GET',
        data: {
          ...params.data,
          // line: getDefaultParams().lineCode
        },
        // config: {
        //     isIntactUrl: true
        // }
      });
      return useRequest(params);
    },
    /** 加载车辆状态列表 */
    loadVehicleStatus: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/vehicleStatus`,
        method: 'GET',
        data: {
          line: getDefaultParams().lineCode,
        },
        // config: {
        //     isIntactUrl: true
        // }
      });
      return useRequest(params);
    },
     /** 加载车站状态列表 */
     loadStationStatus: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/stationStatus`,
        method: 'GET',
        data: {
          lineCode: getDefaultParams().lineCode,
        },
      });
      return useRequest(params);
    },
    loadStation: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/station`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    loadStationRouteRelation: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getRouteEdges`,
        method: 'GET',
        data: {
          ...params.data,
          ...getDefaultParams(),
        },
      });
  
      return useRequest(params);
    },
    loadLineData: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/line`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    loadUserInfo: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/driverStatus`,
        method: 'GET',
        data: {
          ...params,
        },
      });
      return useRequest(params);
    },
    atsSwitch: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/trainTracking/atsSwitch`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
          ...params,
        },
      });
      return useRequest(params);
    },
    atsStatus: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/trainTracking/atsStatus`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    atsSwitchStatus: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/trainTracking/atsSwitchStatus`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    userLinePermission: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/line/list`,
        method: 'GET',
        data: {
          // ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 车库的司机 */
    yardDriverStatus: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/yardDriverStatus`,
        method: 'GET',
        data: {
          // ...params(),
          line: getDefaultParams().lineCode,
        },
      });
      return useRequest(params);
    },
    /** 车站的司机 */
    waitingDriverStatus: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/position/display/waitingDriverStatus`,
        method: 'GET',
        data: {
          // ...getDefaultParams(),
          line: getDefaultParams().lineCode,
        },
      });
      return useRequest(params);
    },
    /** 【❤️轨道路线】 text */
    getLineText: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getLineText`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 【❤️轨道路线】 SpZone */
    getLineSpZone: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getLineSpZone`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 【❤️轨道路线】mask */
    getLineMask: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getMaskList`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 【轨道路线】circle */
    getLineCircle: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getCircleJson`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 【轨道路线】route */
    getLineRoute: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getRouteListJson`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 【轨道路线】getRouteEdges */
    getLineRouteEdges: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getRouteEdgesJson`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 【轨道路线】station */
    getLineStation: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getStationList`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    /** 【轨道路线】stationName */
    getLineStationName: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/lineDataForDisplay/getStationNameList`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    // 加载行车预警
    getEarlyWarning: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/earlyWarn/queryWarnStation`,
        method: 'POST',
        data: {
          ...getDefaultParams(),
          ...params.data,
        },
      });
      return useRequest(params);
    },
    /** 面板数据 行车预警 */
    getTaskEarlyWarning: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/earlyWarn/list`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
          ...params.data,
        },
      });
      return useRequest(params);
    },
    /** 面板数据 通知公告 */
    getPublicNotice: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/notice/listForManager`,
        method: 'GET',
        data: {
          ...getDefaultParams(),
          deleteFlag: 0,
          ...params.data,
        },
      });
      return useRequest(params);
    },
    getUserInfo: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/system/user/getInfo`,
        method: 'GET',
        data: {
          // ...getDefaultParams(),
        },
      });
      return useRequest(params);
    },
    //
    getLineList: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/line/listByLoginUserLineCodes`,
        method: 'GET',
        data: {},
      });
      return useRequest(params);
    },
    getTrainCode: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/trainAttributes/list`,
        method: 'GET',
        data: {
          ...params,
        },
      });
      return useRequest(params);
    },
    getPlatformList: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/basicData/platform/list`,
        method: 'GET',
        data: {
          ...params,
        },
      });
      return useRequest(params);
    },
    getElecOrderTemplateList: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/elecOrderTemplate/list`,
        method: 'GET',
        data: {
          ...params,
        },
      });
      return useRequest(params);
    },
    getLatestElecOrder: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/elecOrderRecord/getLatestElecOrder`,
        method: 'GET',
        data: {
          ...params,
        },
      });
      return useRequest(params);
    },
    getDicts: (params: Partial<IRequestParmas> = {}) => {
      let { type } = params;
      Object.assign(params, {
        url: `/prod-api/system/dict/data/type/` + type,
        method: 'GET',
      });
      return useRequest(params);
    },
    getOrderReceiver: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/elecOrderRecord/getOrderReceiver`,
        method: 'GET',
        data: {
          ...params,
        },
      });
      return useRequest(params);
    },
    sendElecOrderTemplate: (params: Partial<IRequestParmas> = {}) => {
      Object.assign(params, {
        url: `/prod-api/task/elecOrderRecord/send`,
        method: 'POST',
        data: {
          ...params,
        },
      });
      return useRequest(params);
    },
  };
  


