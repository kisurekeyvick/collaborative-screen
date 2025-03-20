import React, { FC, useEffect, useState, useMemo, useRef } from 'react'
import { Button, Modal, Table, message } from 'antd';
import { EnvironmentOutlined } from '@ant-design/icons'
import { ILineInfo, getPermissionLineList } from '@/pages/monitoring/component/LineSelect/lineConfig';
import './index.scss'


export interface IProps {
    onClose: Function
    onComplete: (lineInfo: ReturnType<typeof getPermissionLineList>[0]) => void
    show: boolean
    title: string
    selectedLineInfo: ILineInfo | null
}

const LineSelect: FC<IProps> = (props) => {
    const { title } = props;
    /** 选中的路线 */
    const [selectLineCode, setSelectLineCode] = useState<string>('');
    /** 路线集合 */
    const [lineList, setLineList] = useState<ReturnType<typeof getPermissionLineList>>(getPermissionLineList());

    /**
     * @function
     * @desc 取消选择路线
     */
    const handleCancel = () => {
        props.onClose()
    }

    /**
     * @function
     * @desc 完成选择路线
     */
    const handleComplete = () => {
        if (!selectLineCode) {
            message.warning('请选择路线');
            return;
        }

        const lineInfo = lineList.find(item => item.value === selectLineCode);
        props.onComplete(lineInfo!);
    }

    /**
     * @function
     * @desc 选择路线
     * @param lineItem 
     */
    const handleSelectLine = (lineItem: ReturnType<typeof getPermissionLineList>[0]) => {
        setSelectLineCode(lineItem.value);
    }

    useEffect(() => {
        const { selectedLineInfo } = props;
        const { lineCode } = selectedLineInfo!;
        setSelectLineCode(lineCode);
    }, [props.selectedLineInfo])

    return (
        <Modal 
            title={title}
            open={true}
            onCancel={handleCancel}
            footer={[
                <Button onClick={handleCancel}>
                    取消
                </Button>,
                <Button type="primary" onClick={handleComplete}>
                    确定
                </Button>
            ]}
            className='line-select-modal'
        >
            <div className='lineCode-list'>
                {
                    lineList.map(item => (
                        <div 
                            key={item.value} 
                            className={`lineCode-list__item ${item.value === selectLineCode}`}
                            onClick={() => handleSelectLine(item)}
                        >
                            <img src={item.imgSrc} alt='line-pic' />
                            <div className='lineCode-list__item-lineName'>{ Number(item.value) }号线</div>

                            <div className='lineCode-list__item-control'>
                                { item.value === selectLineCode && <EnvironmentOutlined /> }
                            </div>
                        </div>
                    ))
                }
            </div>
        </Modal>
    )
}

export default LineSelect
