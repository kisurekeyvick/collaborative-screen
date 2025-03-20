import React, { FC, useEffect, useState, useMemo, useRef } from 'react';
import { Button, Modal, Table, Spin, Empty } from 'antd';
import lineStore from '@/store/lineStore';
import { LoadingOutlined } from '@ant-design/icons';
import { observer } from 'mobx-react-lite';
import { BorderBox10, BorderBox12 } from '@jiaminghi/data-view-react';
import './index.scss';

interface IProps {
    onClose: Function
    onEmit: Function
    [key: string]: any
}

const LineEarlyWarn: FC<IProps> = (props) => {
    const { payload, show } = lineStore.showEarlyWarnInfo;

    /**
     * @function
     * @desc 关闭弹窗
     */
    const handleCancel = () => {
        lineStore.setShowEarlyWarnInfo({
            show: false,
            payload: null
        });

        props.onClose();
    }

    return (
        <Modal 
            wrapClassName='statonEarlywarn-modal'
            width={700}
            title={null}
            open={show}
            onCancel={handleCancel}
            footer={null}
        >
            <BorderBox12 className="header-center-decoration">
                <div className='statonEarlywarn-content'>
                    <div className='statonEarlywarn-title'>
                        <span>{'行车警告'}</span>
                    </div>

                    {
                        payload && (
                            <div className='statonEarlywarn-pushContent'>
                                {
                                    (payload?.contents || []).map((item: string, index: number) => (
                                        <p key={index}>
                                            { item }
                                        </p>
                                    ))
                                }
                            </div>
                        )
                    }

                    {
                        (!payload || !Array.isArray(payload?.contents)) && (
                            <div className='statonEarlywarn-noContent'>
                                <Empty 
                                    image={Empty.PRESENTED_IMAGE_SIMPLE} 
                                    description={
                                        <span className='statonEarlywarn-noContent_text'>暂无数据</span>
                                    }
                                />
                            </div>
                        )
                    }
                </div>
            </BorderBox12>
        </Modal>
    )
}

export default observer(LineEarlyWarn)