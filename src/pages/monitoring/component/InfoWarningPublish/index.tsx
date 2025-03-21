import IconFont from '@/components/icon-font';
import lineStore from '@/store/lineStore';
import dayjs from 'dayjs';
import { Empty } from 'antd';
import { Storage } from '@/utils/storage';
import { storageEnum } from '@/service/enum/storageEnum';
import EditModal from './editModal';
import styles from  './index.scss';
import clearDayPng from '@/assets/img/monitoring/lineChartContentRight/clearDay.png';
import typhoonPng from '@/assets/img/monitoring/lineChartContentRight/typhoon.png';
import warningPng from '@/assets/img/monitoring/lineChartContentRight/warning.png';
import { useMemo, useState } from 'react';
import classNames from 'classnames';

interface Props {
    [key: string]: any
}

interface INoticeInfo {
    dataTime: dayjs.Dayjs
    content: string
}

const getDefaultData = () => {
    const data = Storage.get(storageEnum.InfoWarningPublish);
    if (data) {
        return data;
    } else {
        return { 
            dataTime: dayjs(), 
            // 我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容
            content: '' }
    }
}

const useNoData = false;

const InfoWarningPublish: React.FC<Props> = (props) => {
    const [editModalProps, setEditModalProps] = useState<{
        show: boolean
    }>({
        show: false
    });
    const [noticeInfo, setNoticeInfo] = useState<INoticeInfo>(getDefaultData());
    
    return (
        <div className={styles.InfoWarningPublish}>
            <div className={styles.warning}>
                <div className={styles.warningTop}>
                    <div className={styles.warningTopLeft}>
                        <img alt='clearDay' src={clearDayPng} />
                        <p>晴</p>
                        <p>15℃/30℃</p>
                    </div>
                    <div className={styles.warningTopRight}>
                        <img alt='typhoon' src={typhoonPng} />
                        <p>上海气象局发布未来3小时候天气晴朗，西风3级。</p>
                    </div>
                </div>
               
                <div className={classNames(styles.warningBottom, {
                    [styles.noDatawarningBottom]: !noticeInfo.content
                })} onClick={() => {
                    setEditModalProps({ show: true })
                }}>
                    { noticeInfo.content ? (
                        <>
                            <span className={styles.warningIcon}>
                                {/* <IconFont type="icon-warning" /> */}
                                <img src={warningPng} />
                            </span>
                            <div className={styles.warningContent}>
                                <span>{ dayjs(noticeInfo.dataTime).format('M月D日-HH:mm:ss') }</span>
                                <span>{ noticeInfo.content }</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <Empty imageStyle={{
                                width: '2.5vw'
                            }} className={styles.empty} description="暂无数据" />
                        </>
                    ) }
                    
                </div>
            </div>

            {
                editModalProps.show && (
                    <EditModal 
                        onClose={() => { setEditModalProps({ ...editModalProps, show: false }) }}
                        onComplete={(info: INoticeInfo) => {
                            setNoticeInfo(info);
                            Storage.set(storageEnum.InfoWarningPublish, info);
                            setEditModalProps({ ...editModalProps, show: false });
                        }}
                        noticeInfo={noticeInfo}
                    />
                )
            }
        </div>
    )
}

export default InfoWarningPublish