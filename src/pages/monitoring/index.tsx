import LineHead from '@/pages/monitoring/component/LineHead';
import InfoWarningPublish from '@/pages/monitoring/component/InfoWarningPublish';
import InfoPublicNotice from '@/pages/monitoring/component/InfoPublicNotice';
import InfoPublishTransfer from '@/pages/monitoring/component/InfoPublishTransfer';
import LineCoreChart from '@/pages/monitoring/component/LineCoreChart';
import InfoDriverInfo from '@/pages/monitoring/component/InfoDriverInfo';
import InfoEmergencyEvent from '@/pages/monitoring/component/InfoEmergencyEvent';
import InfoEmergencySuggestion from '@/pages/monitoring/component/InfoEmergencySuggestion';
import InfoTrainList from '@/pages/monitoring/component/InfoTrainList';
import LineATS from '@/pages/monitoring/component/LineATS';
import { useEffect, useState, useRef } from 'react';
import { Modal, Tooltip } from 'antd';
import { ExclamationCircleFilled } from '@ant-design/icons';
import { useNavigate, history, useLocation } from 'umi';
import { useLanguage, usePicture } from '@/utils/i18';
import { cloneDeep, debounce } from 'lodash';
import { Storage } from '@/utils/storage';
import { storageEnum } from '@/service/enum/storageEnum';
import IconFont from '@/components/icon-font';
import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';
import appStore from '@/store/appStore';
import lineStore from '@/store/lineStore';
import LineSelect from '@/pages/monitoring/component/LineSelect';
import LineSetting from '@/pages/monitoring/component/LineSetting';
import LineDriverInfo from '@/pages/monitoring/component/LineDriverInfo';
import type { ITrainColorList } from '@/pages/monitoring/component/LineSetting/config';
import { getDefaultLineInfo, storeSelectedLine } from '@/pages/monitoring/component/LineSelect/lineConfig';
import type { ILineInfo } from '@/pages/monitoring/component/LineSelect/lineConfig';
import type { IProps as LineSelectProps } from '@/pages/monitoring/component/LineSelect';
import { lineActionEnum } from '@/service/enum/lineActionEnum';
import { SettingOutlined } from '@ant-design/icons';
import {
    loadAtsStatus,
    loadyardDriverStatus,
    loadWaitingDriverStatus,
    loadVehicleStatus,
    loadStationStatus,
    loadStationRouteRelation,
    loadLineBasicData,
    loadEarlyWarning,
    loadElecOrderData,
    loadTaskEarlyWarning,
    loadPublicNotice,
    loadLineSetting
} from './hook';
import './index.scss';
import styles from './index.scss';
import classNames from 'classnames';

const { confirm } = Modal;

interface Props {
    [key: string]: any
}

const Monitoring: React.FC<Props> = (props) => {
    const navigate = useNavigate();
    // const [companyName, setcompanyName] = useState<string>('上海XX线运营协同中心');
    const [currentTime, setCurrentTime] = useState<string>(
        dayjs().format('YYYY-MM-DD HH:mm'),
    );
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
    const [isInfoTrainListExpand, setIsInfoTrainListExpand] = useState<boolean>(false)
    /** 当前路线信息 */
    const [lineInfo, setLineInfo] = useState<ILineInfo>(getDefaultLineInfo());
    /** 定时器 */
    const intervalRef = useRef<{
        timeInterval: NodeJS.Timer | null
        loadAtsStatus: NodeJS.Timer | null;
        loadyardDriverStatus: NodeJS.Timer | null;
        loadWaitingDriverStatus: NodeJS.Timer | null;
        loadVehicleStatus: NodeJS.Timer | null;
        loadStationStatus: NodeJS.Timer | null;
        loadEarlyWarning: NodeJS.Timer | null;
    }>({
        timeInterval: null,
        loadAtsStatus: null,
        loadyardDriverStatus: null,
        loadWaitingDriverStatus: null,
        loadVehicleStatus: null,
        loadStationStatus: null,
        loadEarlyWarning: null
    });
    /** 【弹窗信息】线路选择 */
    const [lineSelectProps, setLineSelectProps] = useState<{
        show: boolean;
        selectedLineInfo: ILineInfo | null;
        title: string;
        [key: string]: any;
    }>({
        show: false,
        selectedLineInfo: null,
        title: '线路选择',
    });
    /** 【弹窗信息】设置 */
    const [lineSettingProps, setLineSettingProps] = useState<{
        show: boolean;
    }>({
        show: false
    })
    /** 刷新key */
    const [resizeRefresh, setResizeRefresh] = useState<number>(0)
    const resizeRefreshRef = useRef<number>(0)
    /** 模块搜索 */
    const [shrink, setShrink] = useState<{
        left: boolean
        right: boolean
        bottom: boolean
    }>({
        left: false,
        right: false,
        bottom: false
    })

    /**
     * @function
     * @desc 更新时间
     */
    const updateCurrentTime = async () => {
        const time = dayjs().format('YYYY-MM-DD HH:mm');
        setCurrentTime(time);
    };

    /**
     * @function
     * @desc 展示路线设置
     */
    const handleShowLineSetting = () => {
        setLineSettingProps({ show: true });
    }

    /**
     * @function
     * @desc 关闭路线设置
     */
    const handleCloseLineSetting = () => {
        setLineSettingProps({ show: false });
    }

    /**
     * @function
     * @desc 完成路线设置
     */
    const handleCompleteLineSetting = (trainColorList: ITrainColorList) => {
        handleCloseLineSetting();
        lineStore.launchLineAction({
            action: lineActionEnum.TRAINCOLORCHANGE,
            payload: cloneDeep(trainColorList)
        });
    }

    /**
     * @function
     * @desc 点击展示线路选择
     */
    const handleShowSelectLine = () => {
        setLineSelectProps({
            ...lineSelectProps,
            show: true,
            selectedLineInfo: { ...lineInfo },
        });
    };

    /**
     * @function
     * @desc 关闭线路选择
     */
    const handleCloseLineSelect = () => {
        setLineSelectProps({
            ...lineSelectProps,
            show: false,
        });
    };

    /**
     * @function
     * @desc 完成路线选择
     * @param nextLineInfo 
     */
    const handleCompleteLineSelect: LineSelectProps['onComplete'] = (nextLineInfo) => {
        handleCloseLineSelect();
        const { imgSrc, value, linkUrl } = nextLineInfo;
        /** 重复选择路线，不会重新加载数据 */
        if (lineInfo.lineCode !== value) {
            /** 缓存选择的路线 */
            console.log(value, '------------------》value;/weather/7d');
            storeSelectedLine(value);

            /** 重新渲染路线图 */
            lineStore.launchLineAction({
                payload: { lineCode: value },
                action: lineActionEnum.LINECODECHANGE,
            });

            /** 更新选中的路线信息 */
            setLineInfo({
                imgSrc,
                lineCode: value,
                updateTime: Date.now(),
            });

            /** 初始化，不展示路线图 */
            lineStore.setShowLineChart(false);

            /** 
             * @desc 因为定时器延后执行，所有有些方法必须在最开始执行一遍
             */
            loadFirstRenderData();

            /** 加载定时数据 */
            loadIntervalData();
        }
    }

    /**
     * @function
     * @desc 页面size发生变化
     */
    const runDeounceResize = debounce(() => {
        resizeRefreshRef.current = resizeRefreshRef.current + 1;
        setResizeRefresh(resizeRefreshRef.current);
        /** 【更新全局】记录页面resize的改变时间 */
        appStore.updateResizeChange();
    }, 150)
    
    const listenResize = () => {
        runDeounceResize();
    }

    /**
     * @function
     * @desc 展示信息
     */
    const handleShowInfo = () => {

    }

    /**
     * @function
     * @desc 全屏、退出全屏
     */
    const handleToggleScreen = () => {
        const nextValue = !isFullscreen;
        setIsFullscreen(!isFullscreen);

        if (nextValue) {
            /** 全屏 */
            // document.documentElement.requestFullscreen();
            setShrink({
                left: true,
                right: true,
                bottom: true
            })
        } else {
            /** 退出全屏 */
            // document.exitFullscreen();
            setShrink({
                left: false,
                right: false,
                bottom: false
            })
        }

        setTimeout(() => {
            lineStore.launchLineAction({
                action: lineActionEnum.ADAPTLINECHART,
                payload: Date.now()
            });
        }, 450);
    }

    /**
     * @function
     * @desc 定时器中初次加载的数据
     */
    const loadFirstRenderData = async () => {
        /** 加载站台、路线关系数据 */
        loadStationRouteRelation();
        /** 加载 ats状态数据 */
        loadAtsStatus();
        /** 加载 车站执勤数据 */
        loadyardDriverStatus();
        /** 加载 待出发司机 */
        loadWaitingDriverStatus();
        /** 加载 司机的数据 */
        loadVehicleStatus();  
        /** 加载 车站的数据 */  
        loadStationStatus();
        /** 加载路线数据 */
        loadLineBasicData();
        /** 加载发布调令 */
        loadElecOrderData();
        /** 加载列车警告 */
        loadTaskEarlyWarning();
        /** 加载通知公告 */
        loadPublicNotice();
        /** 加载路线图设置的数据 */
        loadLineSetting();
    }

    /**
     * @function
     * @desc 加载定时数据
     */
    const loadIntervalData = () => {
        /** 一次性全部清除定时器 */
        clearInterval(intervalRef.current!.loadAtsStatus!);
        clearInterval(intervalRef.current!.loadyardDriverStatus!);
        clearInterval(intervalRef.current!.loadWaitingDriverStatus!);
        clearInterval(intervalRef.current!.loadVehicleStatus!);
        clearInterval(intervalRef.current!.loadStationStatus!);
        clearInterval(intervalRef.current!.loadEarlyWarning!);

        const time = 1000 * 3;
        const earlyWarnTime = 1000 * 10;

        intervalRef.current.loadAtsStatus = setInterval(() => { loadAtsStatus() }, time);
        intervalRef.current.loadyardDriverStatus = setInterval(() => { loadyardDriverStatus() }, time);
        intervalRef.current.loadWaitingDriverStatus = setInterval(() => { loadWaitingDriverStatus() }, time);
        intervalRef.current.loadVehicleStatus = setInterval(() => { loadVehicleStatus() }, time);
        intervalRef.current.loadStationStatus = setInterval(() => { loadStationStatus() }, time);
        intervalRef.current.loadEarlyWarning = setInterval(() => { loadEarlyWarning() }, earlyWarnTime);
    }

    /**
     * @function
     * @desc 初始化列车头上半部分展示类型
     */
    const initTrainHalfCircleTopType = () => {
        const trainType = Storage.get(storageEnum.LINETRAINNUMSHOW);
        if (!trainType) {
            /** 默认展示 车号 */
            Storage.set(storageEnum.LINETRAINNUMSHOW, 'train_num_act');
        }
    };

    /**
     * @function
     * @desc 初始化页面
     */
    const initPageInfo = async () => {
        /** 初始化车头展示信息 */
        initTrainHalfCircleTopType();

        /** 初始化，不展示路线图 */
        lineStore.setShowLineChart(false);

        /** 
         * @desc 因为定时器延后执行，所有有些方法必须在最开始执行一遍
         */
        loadFirstRenderData();

        /** 加载定时数据 */
        loadIntervalData();
    }

    /**
     * @function
     * @desc 退出登录
     */
    const handleExit = () => {
        confirm({
            title: '提示',
            icon: <ExclamationCircleFilled />,
            content: '是否确认退出登录？',
            cancelText: '取消',
            okText: '确认',
            onOk() {
                appStore.appLogOut();
                navigate({ pathname: '/' }, { replace: true });
            },
            onCancel() {
            },
        });
    }

    useEffect(() => {
        /** 执行初始化页面的配置数据 */
        initPageInfo();

        intervalRef.current.timeInterval && clearInterval(intervalRef.current.timeInterval);
        intervalRef.current.timeInterval = setInterval(() => {
            updateCurrentTime();
        }, 1000 * 30);
        window.addEventListener('resize', listenResize);

        // setTimeout(() => {
        //     setShrink({
        //         left: true,
        //         right: true,
        //         bottom: true
        //     })
        // }, 2000)

        return () => {
            clearInterval(intervalRef.current.timeInterval!);
            clearInterval(intervalRef.current!.loadAtsStatus!);
            clearInterval(intervalRef.current!.loadyardDriverStatus!);
            clearInterval(intervalRef.current!.loadWaitingDriverStatus!);
            clearInterval(intervalRef.current!.loadVehicleStatus!);
            clearInterval(intervalRef.current!.loadStationStatus!);
            clearInterval(intervalRef.current!.loadEarlyWarning!);
            window.removeEventListener('resize', listenResize);
        };
    }, [])

    const handleToggleInfoTrainList = (bool: boolean) => {
        setIsInfoTrainListExpand(bool);
    }

    return (
        <div className={styles.Monitoring}>
            <div className={classNames(styles.lineChart, {
                [styles.lineChartNoBtoom]: shrink.bottom
            })}>
                <div className={styles.lineChartHead}>
                    <div className={styles.lineChartHeadLeft}>
                        <img src={usePicture('companyLogo')} />
                        
                        <img className={styles.lineSelectImg} src={lineInfo.imgSrc} onClick={handleShowSelectLine} />

                        {lineSelectProps.show && (
                            <LineSelect
                                {...lineSelectProps}
                                onClose={() => handleCloseLineSelect()}
                                onComplete={(res) => handleCompleteLineSelect(res)}
                            />
                        )}
                    </div>
                    <div className={styles.lineChartHeadCenter}>
                        <p>上海{Number(lineInfo.lineCode)}号线运营协同中心</p>
                    </div>
                    <div className={styles.lineChartHeadRight}>
                        <span className={styles.lineChartHeadRightTime}>系统时间：{currentTime}</span>
                        <span className={styles.lineChartHeadRightIconInfo} onClick={() => handleToggleScreen()}>
                            <Tooltip placement='bottom' title={`${isFullscreen ? '展开' : '收缩'}`}>
                                { isFullscreen ? (<IconFont type="icon-shrink-screen" />) : (<IconFont type="icon-fullscreen" />) }
                            </Tooltip>
                        </span>
                        <span className={styles.lineChartHeadRightIconInfo} onClick={() => handleShowLineSetting()}>
                            <SettingOutlined />
                        </span>
                        <span className={styles.lineChartHeadRightIconInfo} onClick={() => handleShowInfo()}>
                            <IconFont type="icon-info" />
                        </span>
                        <span className={styles.lineChartHeadRightIconExit} onClick={() => handleExit()}>
                            <IconFont type="icon-exit" />
                        </span>
                    </div>
                </div>
                <div className={styles.lineChartContent}>
                    <div className={classNames(styles.lineChartContentLeft, styles.transition, {
                        [styles.hideLeft]: shrink.left,
                        [styles.showLeft]: !shrink.left,
                        [styles.expandLineChartContentLeft]: isInfoTrainListExpand
                    })}>
                        <InfoTrainList 
                            isHide={shrink.right}
                            onToggleExpand={(bool: boolean) => handleToggleInfoTrainList(bool)}
                        />
                    </div>
                    <div className={styles.lineChartContentCenter}>
                        { lineStore.showLineChart.visible && (
                            <LineCoreChart />
                        ) }

                        <LineATS />
                    </div>
                    <div className={classNames(styles.lineChartContentRight, styles.transition, {
                        [styles.hideRight]: shrink.right,
                        [styles.showRight]: !shrink.right
                    })}>
                        <div className={styles.mixinTitle}>
                            <div className={styles.mixinTitleIcon}>
                                {/* <IconFont type="icon-train2" /> */}
                            </div>
                            <div className={styles.mixinTitleContent}>警告与发布信息</div>
                        </div>
                        {/* 日期天气 */}
                        <InfoWarningPublish />
                        {/* 公告与通知 */}
                        <InfoPublicNotice />
                        {/* 发布调令 */}
                        <InfoPublishTransfer />
                    </div>
                </div>
                <div className={classNames(styles.lineChartBottom, styles.transition, {
                    [styles.hideBottom]: shrink.bottom,
                    [styles.showBottom]: !shrink.bottom
                })}>
                    {/* 车辆行驶信息 */}
                    <InfoDriverInfo />
                    {/* 应急事件信息 */}
                    <InfoEmergencyEvent />
                    {/* 应急处置建议 */}
                    <InfoEmergencySuggestion />
                </div>

                { lineSettingProps.show && (
                    <LineSetting 
                        onCancel={() => handleCloseLineSetting()}
                        onComplete={(res: any) => handleCompleteLineSetting(res)}
                    />
                ) }

                { lineStore.showTrainDriverInfo.show && (
                    <LineDriverInfo 
                        onClose={() => {}}
                        onEmit={() => {}}
                    />
                ) }
            </div>
        </div>
    )
}

export default observer(Monitoring)