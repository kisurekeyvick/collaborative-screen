import { Modal, Button, message, Input, DatePicker, Form, Row, Col } from 'antd';
import React, { FC, useEffect, useState, useMemo, useRef } from 'react';
import styles from './editModal.scss';

interface IProps {
    onClose: Function;
    onComplete: Function;
    content: string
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
            props.onComplete(res.content);
        });
    }

    useEffect(() => {
        form.setFieldValue('content', props.content);
    }, [props.content])

    return (
        <Modal
            open
            title="修改应急处置建议"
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
                <Form
                    form={form}
                    initialValues={{ content: '' }}
                >
                    <Form.Item 
                        className={styles.formItemControl} 
                        name={'content'} label="内容" 
                        // rules={[{ required: true, message: '请输入内容' }]}
                    >
                        <Input.TextArea 
                            placeholder={'请输入内容'}
                            maxLength={2000}
                            showCount
                            autoSize={{ minRows: 4, maxRows: 6 }}
                        />
                    </Form.Item>
                </Form>
            </div>
        </Modal>
    )
}

export default EditModal