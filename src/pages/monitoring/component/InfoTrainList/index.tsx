import IconFont from '@/components/icon-font';
import lineStore from '@/store/lineStore';
import type { IDrawerStation } from '@/store/lineStore';
import { observer } from 'mobx-react-lite';
import { Tooltip } from 'antd';
import styles from './index.scss';
import classNames from 'classnames';
import { lineActionEnum } from '@/service/enum/lineActionEnum';
import { useMemo, useState } from 'react';
import { cloneDeep } from 'lodash';

interface IInfoTrainListProps {
    isHide: boolean
    onToggleExpand: Function
    [key: string]: any
}

interface ITrainItem {
    driverActCode: string
    driverNickName: string
    trainNumber: number
    [key: string]: any
}

const defaultVehicleStatusList = [
    { driverActCode: 'A', driverNickName: 'A', trainNumber: 1050},
    { driverActCode: 'B', driverNickName: 'B', trainNumber: 2060},
]

const InfoTrainList = (props: IInfoTrainListProps) => {
    const { isHide } = props;
    const [isExpand, setIsExpand] = useState<boolean>(false);
    const [tabType, setTabType] = useState<'train' | 'station'>('train')
    const [selectTrain, setSelectTrain] = useState<ITrainItem | null>(null);
    const [selectStation, setSelectStation] = useState<IDrawerStation | null>(null);
    /** 展示列表 */
    const vehicleStatusList = useMemo<Array<ITrainItem>>(() => {
        if (Array.isArray(lineStore.vehicleStatus)) {
            return lineStore.vehicleStatus.map(item => {
                const { 
                    /** 司机工号 */
                    driver_act_code,
                    /** 司机姓名 */
                    driver_act,
                    /** 车次号 */
                    train_number
                } = item;

                return {
                    ...item,
                    driverActCode: driver_act_code,
                    driverNickName: driver_act,
                    trainNumber: train_number
                };
            });
        } else {
            return defaultVehicleStatusList
        }
    }, [lineStore.vehicleStatus])

    /** 车站列表 */
    const stationList = useMemo<IDrawerStation[]>(() => {
        console.log('lineStore.drawerStationList', lineStore.drawerStationList)
        return cloneDeep(lineStore.drawerStationList || []);
    }, [lineStore.drawerStationList])

    /**
     * @function
     * @desc 选中列车
     * @param index 
     */
    const handleSelectTrain = (trainItem: ITrainItem) => {
        setSelectTrain(trainItem);

        lineStore.launchLineAction({
            payload: {
                choosedPerson: cloneDeep(trainItem),
                type: tabType,
            },
            action: lineActionEnum.LOCATIONLINECHART
        });
    }

    /**
     * @function
     * @desc 判断列车是否选中
     * @param trainItem 
     */
    const isTrainSelect = (trainItem: ITrainItem) => {
        if (!selectTrain) {
            return false
        }

        if (
            trainItem.driverActCode === selectTrain.driverActCode &&
            trainItem.driverNickName === selectTrain.driverNickName &&
            trainItem.trainNumber === selectTrain.trainNumber
        ) {
            return true
        }

        return false;
    }

    /**
     * @function
     * @desc 选中站台
     * @param index 
     */
    const handleSelectStation = (stationItem: IDrawerStation) => {
        setSelectStation(stationItem);

        lineStore.launchLineAction({
            payload: {
                choosedPerson: cloneDeep(stationItem),
                type: tabType,
            },
            action: lineActionEnum.LOCATIONLINECHART
        });
    }

    /**
     * @function
     * @desc 判断车站是否选中
     * @param trainItem 
     */
    const isStationSelect = (stationItem: IDrawerStation) => {
        if (!selectStation) {
            return false
        }

        if (
            stationItem.platformCode === selectStation.platformCode
        ) {
            return true
        }

        return false;
    }

    /**
     * @function
     * @desc 展开/收起
     */
    const toggleExpand = () => {
        const nextValue = !isExpand;
        setIsExpand(nextValue);
        props.onToggleExpand(nextValue);

        if (!nextValue) {
            handleSelectTabItem('train');
        }
    }

    /**
     * @function
     * @desc 选择tab项
     * @param tabTypeValue 
     */
    const handleSelectTabItem = (tabTypeValue: 'train' | 'station') => {
        setTabType(tabTypeValue);
        setSelectTrain(null);
        setSelectStation(null);
    }

    const renderList = (list: ITrainItem[] | IDrawerStation[], renderType: 'train' | 'station') => {
        if (renderType === 'train') {
            return (
                (list as ITrainItem[]).map((item, index: number) => {
                    return (
                        <div 
                            className={classNames(styles.listItem, {
                                [styles.selectListItem]: isTrainSelect(item)
                            })} 
                            key={`${item.trainNumber}-${index}`}
                            onClick={() => handleSelectTrain(item)}
                        >   
                            {
                                !isExpand ? (
                                    <Tooltip
                                        placement='right'
                                        color='#0e375b'
                                        title={(
                                            <div className={styles.tooltipTitle}>
                                                <p><span className={styles.tooltipTitleLabel}>司机工号：</span><span>{item.driverActCode}</span></p>
                                                <p><span className={styles.tooltipTitleLabel}>司机姓名：</span><span>{item.driverNickName}</span></p>
                                                <p><span className={styles.tooltipTitleLabel}>车次号：</span><span>{item.trainNumber}</span></p>
                                            </div>
                                        )}
                                    >
                                        <div className={classNames(styles.innerListItem, {
                                            [styles.selectTrainItem]: isTrainSelect(item),
                                            [styles.unSelectTrainItem]: !isTrainSelect(item)
                                        })} />
                                    </Tooltip>
                                ) : (
                                    <>
                                        <div className={classNames(styles.innerListItem, {
                                            [styles.selectTrainItem]: isTrainSelect(item),
                                            [styles.unSelectTrainItem]: !isTrainSelect(item)
                                        })} />
    
                                        <span className={styles.innerListItemTrainNum}>{item.trainNumber}</span>
                                    </>
                                )
                            }
                        </div>
                    )
                })
            )
        } else if (renderType === 'station') {
            return (
                (list as IDrawerStation[]).map((item, index: number) => {
                    return (
                        <div 
                            className={classNames(styles.trainItem, {
                                [styles.selectStationItem]: isStationSelect(item)
                            })} 
                            key={`${item.platformCode}-${index}`}
                            onClick={() => handleSelectStation(item)}
                        >
                            <p className={styles.innerTrainItemPlatformName}>{item.platformName || item.platformCode}</p>
                        </div>
                    )
                })
            )
        }

        return null;
    }

    if (isHide) {
        return (
            <div className={styles.container} />
        )
    }

    return (
        <div className={styles.container}>
            <div className={classNames(styles.top, {
                [styles.multiplTop]: isExpand
            })}>
                <div className={classNames(styles.title, {
                    [styles.titleSelect]: tabType === 'train',
                    [styles.titleUnSelect]: tabType !== 'train',
                })} onClick={() => handleSelectTabItem('train')}>
                    列车
                </div>

                {
                    isExpand && (
                        <div className={classNames(styles.title, {
                            [styles.titleSelect]: tabType === 'station',
                            [styles.titleUnSelect]: tabType !== 'station',
                        })} onClick={() => handleSelectTabItem('station')}>
                            车站
                        </div>
                    )
                }
            </div>
            <div className={styles.scrollList}>
                <div className={styles.trainList}>
                    { tabType === 'train' && (renderList(vehicleStatusList, 'train')) }
                    { tabType === 'station' && (renderList(stationList, 'station')) }
                </div>
            </div>

            <div 
                className={classNames(styles.toggleExpand, {
                    [styles.showExpand]: !isExpand,
                    [styles.showShrink]: isExpand
                })} 
                onClick={() => toggleExpand()}
            />
        </div>
    )
}

export default observer(InfoTrainList)
