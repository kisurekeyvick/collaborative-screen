import { useMemo, useState } from 'react';
import lineStore from '@/store/lineStore';
import dayjs from 'dayjs';
import { Empty } from 'antd';
import IconFont from '@/components/icon-font';
import { Storage } from '@/utils/storage';
import { storageEnum } from '@/service/enum/storageEnum';
import EditModal from './editModal';
import styles from './index.scss';

interface Props {
    [key: string]: any
}

const getDefaultData = () => {
    const data = Storage.get(storageEnum.EmergencySuggestion);
    if (data) {
        return data;
    } else {
        return '';
        // return '我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容我是内容'
    }
}

const InfoEmergencySuggestion: React.FC<Props> = (props) => {
    const [editModalProps, setEditModalProps] = useState<{
        show: boolean
    }>({
        show: false
    });
    const [content, setContent] = useState<string>(getDefaultData());

    return (
        <div className={styles.InfoEmergencySuggestion}>
            <div className={styles.mixinTitle} onClick={() => {
                setEditModalProps({ show: true })
            }}>
                <div className={styles.mixinTitleIcon}>
                    {/* <IconFont type="icon-train2" /> */}
                </div>
                <div className={styles.mixinTitleContent}>应急处置建议</div>
            </div>
            <div className={styles.emergencyContent}>
                { content.trim() || (
                    <Empty className={styles.empty} description="暂无数据" />
                ) }
            </div>

            {
                editModalProps.show && (
                    <EditModal 
                        onClose={() => { setEditModalProps({ ...editModalProps, show: false }) }}
                        onComplete={(str: string) => {
                            setContent(str);
                            Storage.set(storageEnum.EmergencySuggestion, str);
                            setEditModalProps({ ...editModalProps, show: false });
                        }}
                        content={content}
                    />
                )
            }
        </div>
    )
}

export default InfoEmergencySuggestion
