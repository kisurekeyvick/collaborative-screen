import { useMemo } from 'react';
import ScrollBoard from '@/components/datav/scroll-board';
import lineStore from '@/store/lineStore';
import type { ITaskEarlyWarn } from '@/store/lineStore';
import dayjs from 'dayjs';
import IconFont from '@/components/icon-font';
// import BorderBoxCommon from '@/components/datav/border-box-common';
import styles from './index.scss';
import classNames from 'classnames';

interface Props {
    [key: string]: any
}

const statusEnumInfo: {
    [key: string]: { title: string }
} = {
    '1': {
        title: '正常'
    },
    '2': {
        title: '故障'
    }
}

const InfoDriverInfo: React.FC<Props> = (props) => {
    const warningList = useMemo<Array<ITaskEarlyWarn>>(() => {
        return (lineStore.taskEarlyWarnList || [])
    }, [lineStore.taskEarlyWarnList])

    console.log('warningList-------', warningList)

    return (
        // <BorderBoxCommon>
            <div className={styles.InfoDriverInfo}>
                <div className={styles.mixinTitle}>
                    <div className={styles.mixinTitleIcon}>
                        {/* <IconFont type="icon-train2" /> */}
                    </div>
                    <div className={styles.mixinTitleContent}>车辆行驶信息</div>
                </div>
                <div className={styles.driverInfoList}>
                    <div className={styles.table}>
                        <div className={classNames(styles.tableHead, styles.tablelayout)}>
                            <div>车号</div>
                            <div>预警内容</div>
                            <div>触发站台</div>
                            <div>触发时间</div>
                        </div>
                        <div className={classNames(styles.tableBody)}>
                            <ScrollBoard
                                id="ScrollBoard_DriverInfoList" start={0} stepTime={1000 * 3} stepCount={warningList.length}
                            >
                                {
                                    warningList.map((warning, index) => {
                                        return (
                                            <div 
                                                className={classNames(styles.tablelayout, styles.bodyItem, {
                                                    [styles.lastBodyItem]: index + 1 === warningList.length
                                                })} 
                                                key={index}
                                            >
                                                <div>{ warning.trainNumber }</div>
                                                <div>{ warning.warnContent }</div>
                                                <div>{ warning.touchPlatformName }</div>
                                                <div>
                                                    { warning.touchStartTime } ~ { warning.touchStopTime }
                                                </div>
                                                
                                            </div>
                                        )
                                    })
                                }
                            </ScrollBoard>
                        </div>
                    </div>
                </div>
            </div>
        // </BorderBoxCommon>
    )
}

export default InfoDriverInfo
