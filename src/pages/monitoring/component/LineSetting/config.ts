import { storageEnum, storageEnumDefaultValue } from '@/service/enum/storageEnum';
import { Storage } from '@/utils/storage';
import type { ILineTheme } from '@/store/appStore';
import { cloneDeep, pick } from 'lodash';

export interface ILineSetting {
    /** 是否开启外部定位 */
    atsSource: 'MANAGEMENT' | 'ASSISTANT' | 'NONE' | undefined
    /** 超时时间 */
    timeout: number | undefined;
    /** 软件版本号 */
    version: string | undefined;
    /** 正常运行中色号 */
    normalColor: string | undefined;
    /** 超时运行中色号 */
    delayColor: string | undefined;
    /** 靠站中色号 */
    stopColor: string | undefined;
    [key: string]: any
}

export interface ICustomSetting {
    trainNumType: number | undefined;
    // earlywarn: string | undefined;
    assistDebug: boolean | undefined
    useThemeType: string
    themeColorStyle: string | undefined
    trainIconTrainNoColor: string
    trainIconUserNameColor: string
}

export interface IFormValue extends ICustomSetting, ILineSetting {
    // trainNumShow: string | undefined;
    [key: string]: any
}

export const enumTheme = {
    default: 'default',
    white: 'white'
}

const getDefaultCustomCache = (): ICustomSetting => ({
    trainNumType: 1,
    assistDebug: false,
    trainIconTrainNoColor: '#000000', 
    trainIconUserNameColor: '#000000',
    useThemeType: enumTheme.default,
    themeColorStyle: undefined,
})

const getDefaultHttpCache = (): ILineSetting => ({
    atsSource: undefined,
    timeout: storageEnumDefaultValue.DEFAULTTRAINTIMEOUT,
    version: undefined,
    normalColor: undefined,
    delayColor: undefined,
    stopColor: undefined,
})

/**
 * @function
 * @desc 获取初始化表单值
 * @returns 
 */
export const getInitFormValue = (): IFormValue => {
    /** 用户自己存储在本地的数据 */
    const customCache = Storage.get(storageEnum.CACHELINESETTING);
    /** 一些基于http获取的配置数据 */
    const httpCache = Storage.get(storageEnum.HTTPCACHELINESETTING);
    /** 初始化的数据 */
    const cache: any = {};

    if (customCache) {
        Object.assign(cache, {
            ...getDefaultCustomCache(),
            ...customCache
        });

    } else {
        Object.assign(cache, {
            ...getDefaultCustomCache(),
        });
    }

    if (httpCache) {
        Object.assign(cache, {
            ...getDefaultHttpCache(),
            ...httpCache
        });
    } else {
        Object.assign(cache, {
            ...getDefaultHttpCache()
        });
    }

    return cloneDeep(cache);
}

/**
 * @function
 * @desc app初始化渲染，如果接口加载失败，则使用默认的数据
 */
export const getDefaultLineSettingWhenAppRender = () => {
    /** 用户自己存储在本地的数据 */
    const customCache = Storage.get(storageEnum.CACHELINESETTING);

    return {
        customCache: customCache ? {
            ...getDefaultCustomCache(),
            ...customCache,
        } : {...getDefaultCustomCache()},
        httpCache: {...getDefaultHttpCache()}
    };
}

/**
 * @function
 * @desc 获取默认的路线主题
 */
export const getInitLineThemeStyle = () => {
    const cache = Storage.get(storageEnum.CACHELINESETTING);
    if (cache) {
        return buildLineThemeStyle(cache.useThemeType);
    }

    return buildLineThemeStyle(enumTheme.default);
}

/**
 * @function
 * @desc 构建路线主题 
 * @param useThemeType 
 * @returns 
 */
export const buildLineThemeStyle = (
    useThemeType: string
): ILineTheme => {
    if (useThemeType === enumTheme.white) {
        return {
            /** 主题 */
            themeType:useThemeType,
            /** 背景色 */
            monitorBgStyle: {
                background: '#eaedf6',
            },
            /** 顶部侧边的字体颜色 */
            monitorTopSideColor: {
                color: '#231814'
            },
            /** 顶部中心的字体颜色 */
            monitorTopCenterColor: {
                color: '#2728f2',
            },
            /** 当班情况/今日当班 */
            monitorStaticLeftColor: {
                fontStyle: {
                    color: '#231814',
                },
                Decoration2: {
                    color: ['#2629f2', '#2629f2']
                }
            },
            /** 列车运行图/今日运行图 */
            monitorStaticCenterColor: {
                fontStyle: {
                    color: '#231814',
                },
                BorderBox10: {
                    color: ['#2629f2', '#2629f2'],
                    boxShadow: '#fff' // #b1b7e7
                }
            },
            monitorStaticRightColor: {
                fontStyle: {
                    color: '#231814',
                },
                Decoration6: {
                    color: ['#2629f2', '#2629f2']
                }
            },
            /** 顶部右侧，切换 整体情况、线路情况 */
            monitorRightSwitch: {
                select: {
                    background: '#2728f2',
                    color: '#fff'
                },
                unSelect: {
                    background: '#d9d9d9',
                    color: '#fff'
                },
            },
            /** dataV控件的线条颜色 */
            dataVLineColor: {
                /** 控件名称 */
                BorderBox13: {
                    color: ['#2629f2', '#2629f2']
                },
                LineDecoration11: {
                    color: ['#2629f2', '#2629f2'],
                    polygonColorList: ['#fff', '#fff', '#fff', '#fff', '#fff']
                }
            },
        };
    }

    return {
        /** 主题 */
        themeType:useThemeType,
        monitorBgStyle: {},
        monitorTopSideColor: {},
        monitorTopCenterColor: {},
        monitorStaticLeftColor: {
            fontStyle: {},
            Decoration2: {
                color: ['#3faacb', '#fff']
            }
        },
        monitorStaticCenterColor: {
            fontStyle: {},
            BorderBox10: {
                color: ['#1d48c4', '#d3e1f8'],
                boxShadow: undefined
            }
        },
        monitorStaticRightColor: {
            fontStyle: {},
            Decoration6: {
                color: ['#7acaec', '#7acaec']
            }
        },
        monitorRightSwitch: {
            select: {
                background: 'transparent',
                color: '#FFD45D'
            },
            unSelect: {
                background: 'transparent',
                color: '#fff'
            }
        },
        dataVLineColor: {
            /** 控件名称 */
            BorderBox13: {},
            LineDecoration11: {
                color: ['#2cf7fe', '#1a98fc'],
                polygonColorList: [
                    'rgba(44,247,254,0.1)',
                    'rgba(44,247,254,0.1)',
                    'rgba(44,247,254,0.1)',
                    'rgba(44,247,254,0.1)',
                    'rgba(26,152,252,0.2)'
                ]
            }
        },
    };
}

export interface ITrainColorList {
    normalColor: string;
    delayColor: string;
    stopColor: string;
}
  
export const defaultTrainColorList = {
    normalColor: '#46BE04',
    delayColor: '#FF0033',
    stopColor: '#FF9900',
};
