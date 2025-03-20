import {
    Button,
    Form,
    Input,
    Drawer,
    Tabs,
    Table,
    Tag,
    Tooltip,
    Select,
    Cascader,
    message,
} from 'antd';
import React, { FC, useEffect, useMemo, useState, useRef } from 'react';
import {
    StepBackwardOutlined,
    StepForwardOutlined,
    SettingOutlined,
    AimOutlined,
} from '@ant-design/icons';
import {
    driverColumns,
    trainColumns,
    stationColumns,
    searchOptions,
    IFilterType,
    ITrainColorList, defaultTrainColorList
} from '@/pages/monitoring/component/LineDrawer/config';
import LineSetting from '@/pages/monitoring/component/LineSetting';
import lineStore from '@/store/lineStore';
import { lineActionEnum } from '@/service/enum/lineActionEnum';
import { cloneDeep } from 'lodash';
import './index.scss';

interface IProps {
    lineCode: string
    onDrawerClose: Function
    onSettingComplete: Function
    driverList: any[]
    stationList: any[]
    [key: string]: any
}

const { TabPane } = Tabs;
const { Search } = Input;
const { Option } = Select;

const LineDrawer: FC<IProps> = (props) => {
    const { lineCode, onDrawerClose, driverList, stationList, onSettingComplete } = props;
    /** 弹窗设置是否展示 */
    const [showSettingModal, setSettingModal] = useState<boolean>(false);
    /** 搜索内容 */
    const [searchValue, setSearchValue] = useState<string>('');
    /** 设置选中的选项 */
    const [selectedOptionValue, setSelectedOptionValue] = useState<{
        value: string;
        label: string;
        type: IFilterType;
    }>(searchOptions[0]);

    /**
     * @func
     * @desc 是否展示设置弹窗
     * @param bool
     */
    const toggleSettingMenu = (bool: boolean) => {
        setSettingModal(bool);
    };

    /**
     * @function
     * @desc 处理搜索
     * @param value
     * @param event
     * @returns
     */
    const handleSearchChange = (value: string, event: any) => {
        /** 当前选择的搜索类型 */
        const { value: driverItemKey, type: filerType } = selectedOptionValue;
        /** 过滤的列表 */
        const list = driverList.filter((item) =>
            (item[driverItemKey] as string).includes(value),
        );
        if (list.length === 0) {
            message.error('暂无数据');
            return;
        }

        handleTableRow(event, list[0], filerType);
        onDrawerClose();
    };

    /**
     * @function
     * @desc 选项发生变化回调
     */
    const handleSelectOptionChange = (value: string) => {
        setSearchValue('');
        /** 设置选中项 */
        const option = searchOptions.find((item) => item.value === value)!;
        setSelectedOptionValue(option);
    };

    /**
     * @function
     * @desc 行点击事件
     * @param event
     * @param record
     */
    const handleTableRow = (
        event: React.MouseEvent,
        record: any,
        type: 'driver' | 'train' | 'station',
    ) => {
        lineStore.launchLineAction({
            payload: {
                choosedPerson: cloneDeep(record),
                type,
            },
            action: lineActionEnum.LOCATIONLINECHART
        });
    };

    /**
     * 弹窗设置配置 props
     */
    const settingContainerProps = {
        successFunc: (trainColorList: ITrainColorList) => {
            /** 关闭抽屉 */
            setSettingModal(false);
            toggleSettingMenu(false);
            /** 发起修改色系 */
            lineStore.launchLineAction({
                action: lineActionEnum.TRAINCOLORCHANGE,
                payload: cloneDeep(trainColorList)
            })
            /** 完成设置 */
            onSettingComplete();
        },
        cancelFunc: () => {
            setSettingModal(false);
            toggleSettingMenu(false);
        },
    };

    return (
        <>
            <Drawer
                title={
                    <>
                    <div className="drawer-search__title">
                        <span>{Number(lineCode)}号线</span>
                        <span onClick={() => toggleSettingMenu(true)}>
                        <SettingOutlined />
                        </span>
                    </div>
                    </>
                }
                placement={'left'}
                closable={false}
                onClose={() => onDrawerClose()}
                visible={true}
                className="line-search__drawer"
                key={'line'}>
                <div className="line-search_wrap">
                    <Search
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        setSearchValue(event.target.value);
                    }}
                    value={searchValue}
                    onSearch={handleSearchChange}
                    addonBefore={
                        <Select
                        value={selectedOptionValue.value}
                        onChange={handleSelectOptionChange}>
                        {searchOptions.map((item) => {
                            return (
                            <Option key={item.value} value={item.value}>
                                {item.label}
                            </Option>
                            );
                        })}
                        </Select>
                    }
                    />
                </div>
                <Tabs type="card">
                    <TabPane tab="司机列表" key="driver">
                    <Table
                        onRow={(record) => {
                        return {
                            onClick: (event) => handleTableRow(event, record, 'driver'),
                        };
                        }}
                        pagination={false}
                        columns={driverColumns}
                        dataSource={driverList}
                        size="middle"
                    />
                    </TabPane>
                    <TabPane tab="列车列表" key="train">
                    <Table
                        onRow={(record) => {
                        return {
                            onClick: (event) => handleTableRow(event, record, 'train'),
                        };
                        }}
                        pagination={false}
                        columns={trainColumns}
                        dataSource={driverList}
                        size="middle"
                    />
                    </TabPane>
                    <TabPane tab="站点列表" key="plateform">
                    <Table
                        onRow={(record) => {
                        return {
                            onClick: (event) => handleTableRow(event, record, 'station'),
                        };
                        }}
                        pagination={false}
                        columns={stationColumns}
                        dataSource={stationList}
                        size="middle"
                    />
                    </TabPane>
                </Tabs>
            </Drawer>

            {showSettingModal && <LineSetting {...settingContainerProps} />}
        </>
    )
}

export default LineDrawer