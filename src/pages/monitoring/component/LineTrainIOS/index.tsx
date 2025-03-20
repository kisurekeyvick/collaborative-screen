import React, { FC, useEffect, useState, useMemo, useRef } from 'react';
import { Button, Modal, Table, Spin, Empty } from 'antd';
import lineStore from '@/store/lineStore';
import { LoadingOutlined } from '@ant-design/icons';
import { lineApi, api } from '@/api';
import { observer } from 'mobx-react-lite';
import { CloseCircleOutlined } from '@ant-design/icons';
import './index.scss';

interface IProps {
    onClose: Function
    onEmit: Function
    [key: string]: any
}

const LineTrainIOS: FC<IProps> = (props) => {
    const [loading, setLoading] = useState<boolean>(false)
    const [iosInfo, setIosInfo] = useState<{
        pushTime: string
        pushContent: string
        nickName: string
        userName: string
    } | null>(null);
    const { payload, show } = lineStore.showTrainIOSInfo;

    /**
     * @function
     * @desc 关闭弹窗
     */
    const handleCancel = () => {
        lineStore.setShowTrainIOSInfo({
            show: false,
            payload: null
        });

        props.onClose();
    }

    /**
     * @function
     * @desc 加载数据
     */
    const loadData = () => {
        setLoading(true);
        setIosInfo(null);
        
        api.listIosPushLog({
            data: {
                lineCode: lineStore.lineCode,
                userName: payload?.userCode,
                nickName: payload?.userName,
                trainNumber: payload?.trainNum,
                deleteFlag: 0, 
                pageNum: 1, 
                pageSize: 15
            }
        }).then(res => {
            const [first] = res.rows || [];
            setIosInfo(first || null);
        }).finally(() => {
            setLoading(false);
        });
    }

    useEffect(() => {
        if (show) {
            loadData();
        }
    }, [show])

    /**
     * @desc 标题
     */
    const title = useMemo(() => {
        if (lineStore.showTrainIOSInfo.show) {
            const { userName, userCode } = lineStore.showTrainIOSInfo.payload!;
            return `IOS故障信息（${userName} ${userCode}）`;
        }

        return 'IOS故障信息';
    }, [lineStore.showTrainIOSInfo])

    return (
        <Modal 
            wrapClassName='trainIOS-modal'
            width={700}
            title={null}
            open={show}
            onCancel={handleCancel}
            closeIcon={<CloseCircleOutlined style={{ color: '#ffffff', fontSize: '28px' }} />}
            footer={null}
        >
                <Spin 
                    indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} 
                    spinning={loading} 
                >
                    <div className='iosInfo-content'>
                        <div className='iosInfo-title'>
                            <span>{title}</span>
                        </div>

                        {
                            iosInfo && (
                                <div className='iosInfo-pushContent'>
                                    <p>{iosInfo.pushContent}</p>
                                </div>
                            )
                        }

                        {
                            !iosInfo && (
                                <div className='iosInfo-noContent'>
                                    <Empty 
                                        image={Empty.PRESENTED_IMAGE_SIMPLE} 
                                        description={
                                            <span className='iosInfo-noContent_text'>暂无数据</span>
                                        }
                                    />
                                </div>
                            )
                        }
                    </div>
                </Spin> 
        </Modal>
    )
}

export default observer(LineTrainIOS)