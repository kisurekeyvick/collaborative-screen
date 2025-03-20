import { useEffect, useMemo, useState } from 'react';
import lineStore from '@/store/lineStore';
import dayjs from 'dayjs';
import ScrollBoard from '@/components/datav/scroll-board';
import { Storage } from '@/utils/storage';
import { storageEnum } from '@/service/enum/storageEnum';
import EditModal from './editModal';
import { observer } from 'mobx-react-lite';
import type { IListItem } from './editModal';
import styles from  './index.scss';

interface Props {
    [key: string]: any
}

interface ITransferListItem {
    publisher: string
    dataTime: dayjs.Dayjs | null
    content: string
    [key: string]: any
}

const getDefaultData = (canEdit: boolean) => {
    if (!canEdit) {
        return [];
    }

    const data = Storage.get(storageEnum.InfoPublishTransfer);
    const userInfo = Storage.get(storageEnum.USERINFO);
    let userName = 'Admin'
    if (userInfo && userInfo.user) {
        userName = userInfo.user.userName;
    }

    if (data) {
        return data;
    } else {
        const buildItem = () => {
            return { publisher: userName, dataTime: dayjs(), content: '我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容', }
        }

        return Array(10).fill('').map(i => buildItem());
    }
}

const InfoPublishTransfer: React.FC<Props> = (props) => {
    const [editModalProps, setEditModalProps] = useState<{
        show: boolean,
        canEdit: boolean
    }>({
        show: false,
        canEdit: true
    });

    const [transferList, setTransferList] = useState<Array<ITransferListItem>>(getDefaultData(editModalProps.canEdit));

    useEffect(() => {
        if (Array.isArray(lineStore.transferList) && lineStore.transferList.length > 0) {
            const nextTransferList = lineStore.transferList.map(item => {
                return {
                    info: item,
                    publisher: item.commanderUserName,
                    commanderNickName: item.commanderNickName,
                    dataTime: item.orderCreateTime ? dayjs(item.orderCreateTime) : null,
                    content: item.orderContent
                };
            });
            setTransferList(nextTransferList);
            setEditModalProps({ ...editModalProps, canEdit: false });
        }
    }, [lineStore.transferList])

    return (
        <div className={styles.InfoPublishTransfer}>
            <div className={styles.mixinTitle} onClick={() => {
                // setEditModalProps({ ...editModalProps, show: true })
            }}>
                <div className={styles.mixinTitleBar} />
                <div className={styles.mixinTitleContent}>发布调令</div>
            </div>
            <div className={styles.transferList}>
                <ScrollBoard
                    id="ScrollBoard_TransferList"
                    start={0}
                    stepTime={1000 * 3}
                    stepCount={transferList.length}
                >
                    {
                        transferList.map((transfer, index) => {
                            return (
                                <div className={styles.transferItem} key={index}>
                                    <p className={styles.transferItemTime}>{ transfer.dataTime ? dayjs(transfer.dataTime).format('YYYY年M月D日 HH:mm:ss') : '--' }</p>
                                    <div className={styles.transferItemContent}>
                                        <span className={styles.transferItemContentWeight}>{ transfer.publisher }</span>
                                        <span>给</span>
                                        <span className={styles.transferItemContentWeight}>{ transfer.commanderNickName }</span>
                                        <span>发布调令：</span>
                                        <span>{ transfer.content }</span>
                                    </div>
                                </div>
                            )
                        })
                    }
                </ScrollBoard>
            </div>

            {
                    editModalProps.show && (
                        <EditModal 
                            onClose={() => { setEditModalProps({ ...editModalProps, show: false }) }}
                            onComplete={(list: any[]) => {
                                setTransferList(list);
                                Storage.set(storageEnum.InfoPublishTransfer, list);
                                setEditModalProps({ ...editModalProps, show: false });
                            }}
                            record={transferList}
                            min={5}
                        />
                    )
                }
        </div>
    )
}

export default observer(InfoPublishTransfer)