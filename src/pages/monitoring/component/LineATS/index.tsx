import React, { FC, useEffect, useState, useRef } from 'react';
import {
    Tag,
    Tooltip,
    Radio,
    message,
} from 'antd';
import DraggableBox from '@/components/draggableBox';
import type { IDrableEcho } from '@/components/DraggableBox/config';
import { updatSizeToVHAndVW } from '@/utils/datav';
import { AimOutlined } from '@ant-design/icons';
import { Storage } from '@/utils/storage';
import lineStore from '@/store/lineStore';
import { debounce } from 'lodash';
import { lineActionEnum } from '@/service/enum/lineActionEnum';
import type { RadioChangeEvent } from 'antd';
import { storageEnum } from '@/service/enum/storageEnum';
import './index.scss';

interface IProps {
    cssStyle?: React.CSSProperties
    [key: string]: any
}

const LineATS: FC<IProps> = (props) => {
    const { cssStyle } = props;
    const { ATSStatus } = lineStore;
    const [trainNumShow, setFormValue] = useState<string>(Storage.get(storageEnum.LINETRAINNUMSHOW));

    const dragActionRef = useRef<IDrableEcho['action']>('movingStop');

    /**
     * @function
     * @desc 切换列车中的名称展示
     * @param e 
     */
    const handleChangeRadio = (e: RadioChangeEvent) => {
        Storage.set(storageEnum.LINETRAINNUMSHOW, e.target.value);
        setFormValue(e.target.value);

        /** 刷新路线图 */
        debounceRefreshLineChart();
    };

    const debounceRefreshLineChart = debounce(() => {
        lineStore.refreshLineChart();
    }, 500)

    /**
     * @function
     * @desc 重新适配页面
     */
    const handleAdapterPage = () => {
        lineStore.launchLineAction({
            action: lineActionEnum.ADAPTLINECHART,
            payload: Date.now()
        });
    };

    const handleDraggableBoxEcho = (event: IDrableEcho) => {
        dragActionRef.current = event.action;
    }

    return (
        <DraggableBox
            initPosition={{ 
                bottom: updatSizeToVHAndVW(6, 'height'), 
                right: updatSizeToVHAndVW(24, 'width') 
            }}
            targetId='LINE_ATS'
            zIndex={1000}
            onEcho={handleDraggableBoxEcho}
        >
            <div 
                id="LINE_ATS"
                className="ats-status"
                style={{
                    ...cssStyle || {}
                }}
            >
                <span className="adapter-page__icon" onClick={handleAdapterPage}>
                    <Tooltip placement="top" title={'重置轨道路线图'}>
                        <AimOutlined />
                    </Tooltip>
                </span>
                <Tag color={ATSStatus ? '#7cb305' : '#cd201f'}>
                    ATS通讯状态：{ATSStatus ? '正常' : '丢失'}
                </Tag>
                <Radio.Group defaultValue={trainNumShow} onChange={handleChangeRadio}>
                    <Radio value={'train_num_act'}><span className='radio-name'>车号</span></Radio>
                    <Radio value={'train_number'}><span className='radio-name'>车次号</span></Radio>
                    <Radio value={'management_level_display'}><span className='radio-name'>司机分层信息</span></Radio>
                </Radio.Group>
            </div>
        </DraggableBox>
    )
}

export default LineATS