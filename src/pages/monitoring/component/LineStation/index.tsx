import React, { FC, useEffect, useState, useMemo, useRef } from 'react'
import { Button, Modal, Table } from 'antd';
import './index.scss'

interface IProps {
    show: boolean
    title: string
    list: Array<{
        nickname: string; username: string; status:string
    }>
    onClose: Function
}

const columns = [
    {
      title: '姓名',
      dataIndex: 'nickname',
      key: 'nickname',
    },
    {
      title: '工号',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
    },
];

const LineStation: FC<IProps> = (props) => {
    const { title, list } = props;

    const handleCancel = () => {
        props.onClose()
    }

    return (
        <Modal 
            title={title}
            open={true}
            onCancel={handleCancel}
            footer={null}
            className='station-list__modal'
        >
            <Table 
                size='small' 
                dataSource={list} 
                columns={columns} 
                pagination={false} 
                scroll={{ x: 'max-content' ,y: 250 }}
            />
        </Modal>
    )
} 

export default LineStation