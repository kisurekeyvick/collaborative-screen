import { makeAutoObservable, runInAction } from 'mobx';
import { storageEnum } from '@/service/enum/storageEnum';
import { lineActionEnum } from '@/service/enum/lineActionEnum';
import { Storage } from '@/utils/storage';
import { getInitLineThemeStyle, IFormValue, getInitFormValue } from '@/pages/monitoring/component/LineSetting/config';

export interface ILineAction {
    action: lineActionEnum
    payload: any
}

export interface ILineBasicData {
    circleList: any[];
    routeList: any[];
    stationList: any[];
    stationNameList: any[];
    yardList: any[];
    maskList: any[];
    textList: any[];
    spZoneList: any[];
}

export interface ILineTheme {
    monitorBgStyle: any
    monitorTopSideColor: any
    monitorTopCenterColor: any
    monitorRightSwitch: {
        select: any
        unSelect: any
    }
    dataVLineColor: {
        BorderBox13: any,
        LineDecoration11: any
    }
    [key: string]: any
}

export const settingStore = makeAutoObservable<{
    lineSetting: IFormValue
    setLineSetting: ({
        customCache, httpCache
    }: any) => void
}>({
    /** 路线设置 */
    lineSetting: getInitFormValue(),
    setLineSetting(setting) {
        const { customCache, httpCache } = setting;
        this.lineSetting = {
            ...customCache,
            ...httpCache
        };

        /** 直接缓存 */
        Storage.set(storageEnum.CACHELINESETTING, customCache);
        Storage.set(storageEnum.HTTPCACHELINESETTING, httpCache);
    }
});

export default settingStore;
