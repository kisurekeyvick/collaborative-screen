import { useEffect, useMemo, useState } from 'react';
import lineStore from '@/store/lineStore';
import type { IPublicNotice } from '@/store/lineStore';
import dayjs from 'dayjs';
import ScrollBoard from '@/components/datav/scroll-board';
import { Storage } from '@/utils/storage';
import { observer } from 'mobx-react-lite';
import { storageEnum } from '@/service/enum/storageEnum';
import EditModal from './editModal';
import type { IListItem } from './editModal';
import styles from  './index.scss';
import { cloneDeep } from 'lodash';

interface Props {
    [key: string]: any
}

const noticeTypeEnum: {
    [key: string]: string
} = {
    1: '公告',
    2: '通知'
}

const getDefaultData = () => {
    const data = Storage.get(storageEnum.InfoPublicNotice);
    if (data) {
        return data;
    } else {
        const buildItem = () => {
            return {
                type: Math.random() > 0.5 ? '1' : '2', dataTime: dayjs(), content: '我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容'
            }
        }

        return Array(13).fill('').map(i => buildItem());
    }
}

const InfoPublicNotice: React.FC<Props> = (props) => {
    const [editModalProps, setEditModalProps] = useState<{
        show: boolean
    }>({
        show: false
    });

    const noticeList = useMemo(() => {
        if (Array.isArray(lineStore.publicNoticeList) && lineStore.publicNoticeList.length > 0) {
            return cloneDeep(lineStore.publicNoticeList)
        } else {
            return []
        }
    }, [lineStore.publicNoticeList])

    return (
        <div className={styles.InfoPublicNotice}>
            <div className={styles.mixinTitle} onClick={() => {
                // setEditModalProps({ show: true })
            }}>
                <div className={styles.mixinTitleBar} />
                <div className={styles.mixinTitleContent}>公告与通知</div>
            </div>
            <div className={styles.noticeList}>
                <ScrollBoard
                    id="ScrollBoard_Notice"
                    start={0}
                    stepTime={1000 * 2}
                    stepCount={noticeList.length}
                >
                    {
                        noticeList.map((notice, index) => {
                            return (
                                <>
                                    <div className={styles.noticeItem} key={index}>
                                        <span className={styles.noticeItemTag}>{ noticeTypeEnum[notice.noticeType] || '公告' }</span>
                                        <span className={styles.noticeItemTxt}>{ notice.noticeContent }</span>
                                        <span className={styles.noticeItemTime}>{ dayjs(notice.updateTime).format('M月D日') }</span>
                                    </div>
                                    <div className={styles.noticeItemBottom} />
                                </>
                            )
                        })
                    }
                </ScrollBoard>
            </div>

            {/* {
                editModalProps.show && (
                    <EditModal 
                        onClose={() => { setEditModalProps({ ...editModalProps, show: false }) }}
                        onComplete={(list: any[]) => {
                            setNoticeList(list);
                            Storage.set(storageEnum.InfoPublicNotice, list);
                            setEditModalProps({ ...editModalProps, show: false });
                        }}
                        record={noticeList}
                        min={5}
                    />
                )
            } */}
        </div>
    )
}

export default observer(InfoPublicNotice)