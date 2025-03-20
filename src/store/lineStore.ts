import { makeAutoObservable, runInAction } from 'mobx';
import { storageEnum } from '@/service/enum/storageEnum';
import { lineActionEnum } from '@/service/enum/lineActionEnum';
import { Storage } from '@/utils/storage';
import { Env } from '@/api/env';
import { getInitLineThemeStyle, IFormValue, getInitFormValue } from '@/pages/monitoring/component/LineSetting/config';

export type IYardDriverStatus = {
    [key: string]: Array<{ nickname: string; username: string; status: string }>;
  } | null;

export type IVehicleStatus = {
    depart_time: number;
    recent_site: number;
    carriage_factor: any;
    destination: string;
    destination_name: string;
    driver_act: string;
    carriage_weights_origin: string;
    train_num_plan: string;
    driver_act_code: string;
    update_time: number;
    driver_plan: string;
    train_num_act: number;
    in_station: boolean;
    in_trouble: boolean;
    work_status: string;
    crew_status: number;
    direction: number;
    next_site: number;
    timestamp: string;
    goal: any;
    carriage_densities: any
    train_number: number;
    recent_point: string;
    carriage_weights: any;
    line_code: number;
    management_level: number;
    load_factor: number;
    train_density: any
    carriage_code: number;
    key: string;
    [key: string]: any
}

export type IRouteEdgesJson = {
    startEdgeId: string;
    startPlatformCode: string;
    endEdgeId: string;
    endPlatformCode: string;
    lineCode: string;
    routeEdges: string;
    routeEdgeList: string[];
    [key: string]: any
}

export interface ILineBasicData {
    circleList: any[];
    routeList: any[];
    [key: string]: any
}

export interface ILineAction {
    action: lineActionEnum
    payload: any
}

export interface IDrawerStation {
    platformCode: string
    [key: string]: any
}

export interface IShowLineChart {
    visible: boolean
}

export interface IEarlyWarn {
    [key: string]: any
} 

export interface ITaskEarlyWarn {
    trainNumber: string
    warnContent: string
    touchPlatformName: string
    touchStartTime: string
    touchStopTime: string
    [key: string]: any
} 

export interface IStationStatus {
    platformScreenDoorStatus: string
    physicalPlatform: string
    onDutyStaffNumbers: string
    earlywarn: string[]
    platform: string
    stationPassengerFlow: string
    [key: string]: any
}

export interface IShowEarlyWarnInfo {
    show: boolean
    payload: {
        [key: string]: any
    } | null
    [key: string]: any
}

export interface IShowTrainIOSInfo {
    show: boolean
    payload: {
        userCode: string
        userName: string
        trainNum: string
    } | null
    [key: string]: any
}

export interface IShowTrainDriverInfo {
    show: boolean
    payload: {
        userCode: string
        userName: string
        trainNum: string
    } | null
    [key: string]: any
}

export interface IPublicNotice {
    noticeType: number
    noticeContent: string
    updateTime: string
    [key: string]: any
}

export interface ITransferList {
    createBy: string
    orderCreateTime: string
    orderContent: string
    [key: string]: any
}

export interface IWarningPublish {
    [key: string]: any
}

export const lineStore = makeAutoObservable<{
    lineCode: string
    updateAppLineCode: (lineCode: string) => void
    /** ATS通讯状态 */
    ATSStatus: boolean
    setATSStatus: (bool: boolean) => void
    /** 是否展示路线图 */
    showLineChart: IShowLineChart
    setShowLineChart: (visible: boolean) => void
    /** 问题列车颜色 */
    troubleTrainColor: string
    setTroubleTrainColor: (color: string) => void
    refreshLineChart: () => void
    /** 展示列车驾驶员信息 */
    showTrainDriverInfo: IShowTrainDriverInfo
    setShowTrainDriverInfo: (trainDriverInfo: IShowTrainDriverInfo) => void
    /** 车站执勤数据 */
    yardDriverStatus: IYardDriverStatus
    setYardDriverStatus: (yardDriverStatus: IYardDriverStatus) => void
    /** 待出发司机 */
    waitingDriverStatus: IYardDriverStatus
    setWaitingDriverStatus: (waitingDriverStatus: IYardDriverStatus) => void
    /** 车辆状态 */
    vehicleStatus: IVehicleStatus[]
    setVehicleStatus: (vehicleStatus: IVehicleStatus[]) => void
    /** 轨道路线信息，RouteEdges */
    routeEdgesJson: IRouteEdgesJson[]
    setRouteEdgesJson: (routeEdgesJson: IRouteEdgesJson[]) => void
    /** 路线基础数据 */
    lineBasicData: ILineBasicData
    setLineBasicData: (lineBasicData: ILineBasicData) => void
    /** 路线图操作 */
    lineAction: ILineAction | null
    launchLineAction: (lineAction: ILineAction) => void
    /** 【抽屉数据】站台列表 */
    drawerStationList: IDrawerStation[]
    setDrawerStationList: (drawerStationList: IDrawerStation[]) => void
    /** 【路线数据】列车警告 */
    earlyWarnList: IEarlyWarn[]
    setEarlyWarnList: (list: IEarlyWarn[]) => void
    /** 【面板数据】行车预警 */
    taskEarlyWarnList: ITaskEarlyWarn[]
    setTaskEarlyWarnList: (list: ITaskEarlyWarn[]) => void
    /** 【路线数据】展示行车警告 */
    showEarlyWarnInfo: IShowEarlyWarnInfo
    setShowEarlyWarnInfo: (showEarlyWarnInfo: IShowEarlyWarnInfo) => void
    /** 展示IOS推送 */
    showTrainIOSInfo: IShowTrainIOSInfo
    setShowTrainIOSInfo: (showTrainIOSInfo: IShowTrainIOSInfo) => void
    /** 【路线数据】站台状态 */
    stationStatusList: IStationStatus[]
    setStationStatusList: (stationStatusList: IStationStatus[]) => void
    /** 【面板数据】公告与通知 */
    publicNoticeList: IPublicNotice[]
    setPublicNoticeList: (publicNoticeList: IPublicNotice[]) => void
    /** 【面板数据】发布调令 */
    transferList: ITransferList[]
    setTransferList: (transferList: ITransferList[]) => void
    /** 【面板数据】公告与通知 */
    warningPublish: IWarningPublish
    setWarningPublish: (warningPublish: IWarningPublish) => void
}>({
    /** 路线 */
    lineCode: Storage.get(storageEnum.CURRENTLINECODE) || Env.defaultLineCode,
    /** 更新lineCode至全局配置 */
    updateAppLineCode(lineCode: string) {
        this.lineCode = lineCode;
        Storage.set(storageEnum.CURRENTLINECODE, lineCode);
    },
    /** ATS通讯状态 */
    ATSStatus: false,
    setATSStatus(bool) {
        this.ATSStatus = bool;
    },
    /** 更新路线操作 */
    lineAction: null,
    launchLineAction(lineAction: ILineAction) {
        this.lineAction = lineAction;

        if (lineAction.action === lineActionEnum.LINECODECHANGE) {
            this.updateAppLineCode(lineAction.payload.lineCode);
        }
    },
    /** 是否展示路线图 */
    showLineChart: { visible: false },
    setShowLineChart(visible) {
        this.showLineChart = { visible };
    },
    /** 问题列车颜色 */
    troubleTrainColor: '',
    setTroubleTrainColor(color: string) {
        this.troubleTrainColor = color;
    },
    /** 重新刷新路线图 */
    refreshLineChart() {
        this.lineAction = {
            action: lineActionEnum.REFRESHLINECHART,
            payload: this.lineBasicData
        };
    },
    /** 展示列车驾驶员信息 */
    showTrainDriverInfo: {
        show: false,
        payload: null
    },
    setShowTrainDriverInfo(trainDriverInfo) {
        this.showTrainDriverInfo = trainDriverInfo
    },
    /** 【路线数据】车站执勤数据 */
    yardDriverStatus: {},
    setYardDriverStatus(yardDriverStatus) {
        this.yardDriverStatus = yardDriverStatus;
    },
    /** 【路线数据】待出发司机 */
    waitingDriverStatus: {},
    setWaitingDriverStatus(waitingDriverStatus) {
        this.waitingDriverStatus = waitingDriverStatus;
    },
    /** 【路线数据】车辆状态列表 */
    vehicleStatus: [],
    setVehicleStatus(vehicleStatus) {
        this.vehicleStatus = vehicleStatus;
    },
    /** 【路线数据】轨道路线信息，RouteEdges */
    routeEdgesJson: [],
    setRouteEdgesJson(routeEdgesJson) {
        this.routeEdgesJson = routeEdgesJson;
    },
    /** 【路线数据】路线基础数据 */
    lineBasicData: {
        circleList: [],
        routeList: []
    },
    setLineBasicData(lineBasicData: ILineBasicData) {
        this.lineBasicData = lineBasicData;

        this.lineAction = {
            action: lineActionEnum.REFRESHLINECHART,
            payload: this.lineBasicData
        };
    },
    /** 【抽屉数据】站台列表 */
    drawerStationList: [],
    setDrawerStationList(drawerStationList) {
        this.drawerStationList = drawerStationList;
    },
    /** 【路线数据】列车警告 */
    earlyWarnList: [],
    setEarlyWarnList(list) {
        this.earlyWarnList = list;
    },
    /** 【面板数据】行车预警 */
    taskEarlyWarnList: [],
    setTaskEarlyWarnList(list) {
        this.taskEarlyWarnList = list;
    },
    /** 【路线数据】展示行车警告 */
    showEarlyWarnInfo: {
        show: false,
        payload: null
    },
    setShowEarlyWarnInfo(showEarlyWarnInfo) {
        this.showEarlyWarnInfo = showEarlyWarnInfo;
    },
    /** 展示列车IOS推送 */
    showTrainIOSInfo: {
        show: false,
        payload: null
    },
    setShowTrainIOSInfo(showTrainIOSInfo) {
        this.showTrainIOSInfo = showTrainIOSInfo;
    },
    /** 【路线数据】站台状态 */
    stationStatusList: [],
    setStationStatusList(stationStatusList) {
        this.stationStatusList = stationStatusList;
    },
    /** 【面板数据】公告与通知 */
    publicNoticeList: [],
    setPublicNoticeList(publicNoticeList) {
        this.publicNoticeList = publicNoticeList;
    },
    /** 【面板数据】发布调令 */
    transferList: [],
    setTransferList(transferList) {
        this.transferList = transferList;
    },
    /** 【面板数据】公告与通知 */
    warningPublish: {},
    setWarningPublish(warningPublish) {
        this.warningPublish = warningPublish;
    }
});

export default lineStore;
