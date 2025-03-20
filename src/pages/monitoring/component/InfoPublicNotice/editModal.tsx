import { Modal, Button, message, Input, DatePicker, Form, Row, Col, Select } from 'antd';
import dayjs from 'dayjs';
import React, { FC, useEffect, useState, useMemo, useRef } from 'react';
import styles from './editModal.scss';
import { cloneDeep } from 'lodash';
import { DeleteOutlined } from '@ant-design/icons';

export interface IListItem {
    dataTime: dayjs.Dayjs
    content: string
    type: '1' | '2'
    [key: string]: any
}

interface IProps {
    onClose: Function;
    onComplete: Function;
    record: Array<IListItem>
    min: number
    [key: string]: any
}

const EditModal: FC<IProps> = (props) => {
    const [form] = Form.useForm();

    /**
     * @function
     * @desc 提交
     */
    const handleSubmit = () => {
        form.validateFields().then(res => {
            const { list } = res;
            if (list.length < props.min) {
                message.warning(`至少存在${props.min}条数据！`);
                return;
            }

            props.onComplete(cloneDeep(list));
        });
    }

    useEffect(() => {
        const list = props.record.map(item => {
            return {
                ...item,
                dataTime: dayjs(item.dataTime)
            }
        })
        form.setFieldValue('list', list);
    }, [props.record])

    return (
        <Modal
            open
            title="修改公告与通知"
            onCancel={() => props.onClose()}
            footer={[
                <Button key="back" onClick={() => props.onClose()}>
                  关闭
                </Button>,
                <Button key="submit" type="primary" onClick={() => handleSubmit()}>
                  提交
                </Button>
            ]}
            width={700}
        >
            <div className={styles.list}>
                {
                    <Form
                        form={form}
                        initialValues={{ list: [] }}
                    >
                        <Form.List 
                            name={'list'}
                        >
                            {
                                (fields, { add, remove }) => (
                                    <>
                                        {
                                            fields.map(({key, name, ...restField}) => (
                                                <div className={styles.formListItem}>
                                                    <Row gutter={24}>
                                                        <Col sm={24}>
                                                            <Form.Item className={styles.formItemControl} name={[name, 'dataTime']} label="时间" rules={[{ required: true, message: '请选择时间' }]}>
                                                                <DatePicker placeholder='请选择时间' />
                                                            </Form.Item>
                                                        </Col>
                                                        <Col sm={24}>
                                                            <Form.Item className={styles.formItemControl} name={[name, 'type']} label="类型" rules={[{ required: true, message: '请选择时间' }]}>
                                                                <Select placeholder='请选择'
                                                                    options={[
                                                                        { label: '公告', value: '1' },
                                                                        { label: '通知', value: '2' },
                                                                    ]}
                                                                />
                                                            </Form.Item>
                                                        </Col>
                                                        <Col sm={24}>
                                                            <Form.Item className={styles.formItemControl} name={[name, 'content']} label="内容" rules={[{ required: true, message: '请输入内容' }]}>
                                                                <Input.TextArea 
                                                                    placeholder={'请输入内容'}
                                                                    maxLength={2000}
                                                                    showCount
                                                                    autoSize={{ minRows: 4, maxRows: 6 }}
                                                                />
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>

                                                    <span 
                                                        className={styles.delete}
                                                        onClick={() => remove(name)}
                                                    >
                                                        <DeleteOutlined />
                                                    </span>
                                                </div>
                                            ))
                                        }

                                        <div className={styles.add}>
                                            <Button onClick={() => add()}>添加</Button>
                                        </div>
                                    </>
                                )
                            }
                        </Form.List>
                    </Form>
                }
            </div>
        </Modal>
    )
}

export default EditModal
