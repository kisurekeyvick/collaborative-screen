import React, { FC, useEffect, useState, useRef } from 'react';
import Core from '@/pages/monitoring/component/LineCoreChart/Core';
// import { EventEmitEnum } from '@/pages/monitoring/component/LineCoreChart/Core/draw';
import { EventEmitEnum } from '@/lib/LineCore/index';
import LineStation from '@/pages/monitoring/component/LineStation'
import { observer } from 'mobx-react-lite';
import lineStore from '@/store/lineStore';
import './index.scss';

export interface IProps {
  [key: string]: any;
}

const LineCoreChart: FC<IProps> = () => {
  const { 
    /** 路线code */
    lineCode,
    /** 车辆状态列表 */
    vehicleStatus: driverList,
    /** 轨道路线信息 */
    routeEdgesJson: stationRouteRelationList,
    /** 待出发司机 */
    waitingDriverStatus: waitingDriver,
    /** 车站执勤数据 */
    yardDriverStatus: yardDriver,
  } = lineStore;

  /** 弹窗展示站台列表弹窗 */
  const [stationListModalProps, setStationListModalProps] = useState<{
    show: boolean;
    title: string;
    list: Array<{
      nickname: string;
      username: string;
      status: string;
    }>;
  }>({
    show: false,
    title: '',
    list: [],
  });

  /**
   * @function
   * @desc 关闭站台弹窗
   */
  const closeStationListModal = () => {
    setStationListModalProps({
      ...stationListModalProps,
      show: false,
    });
  };

  /**
   * @function
   * @desc 处理订阅的内容
   * @param payload
   */
  const handleLineSubscrible = ({
    action,
    payload,
  }: {
    payload: any;
    action: EventEmitEnum;
  }) => {
    if (action === EventEmitEnum.MOUSEMOVELINESTATION && waitingDriver) {
      /** 针对于鼠标滑过车站，展示弹窗内容 */
      const stationCode = payload;
      const listData = waitingDriver![stationCode];
      if (!listData) {
        return;
      }

      listData.forEach((item) => {
        item.status = '正在出勤';
      });

      const modalProps = {
        list: listData,
        title: '车站出勤人员',
      };

      setStationListModalProps({
        show: true,
        ...modalProps,
      });
    } else if (action === EventEmitEnum.MOUSEMOVEYARDSTATION && yardDriver) {
      /** 针对于鼠标滑过车站，展示弹窗内容 */
      const yardCode = payload;
      const listData = yardDriver![yardCode];
      if (!listData) {
        return;
      }

      listData.forEach((item) => {
        item.status = '正在出勤';
      });
      const modalProps = {
        list: listData,
        title: '车库出勤人员',
      };

      setStationListModalProps({
        show: true,
        ...modalProps,
      });
    }
  };

  return (
    <div className="line-chart-container">
      <div className="line-d3-box">
        <Core
          trainStatusList={driverList}
          stationRouteRelationList={stationRouteRelationList}
          waitingDriver={waitingDriver}
          yardDriver={yardDriver}
          onSubscrible={handleLineSubscrible}
          lineCode={lineCode}
        />
      </div>

      {stationListModalProps.show && (
        <LineStation {...stationListModalProps} onClose={closeStationListModal} />
      )}
    </div>
  );
};

export default observer(LineCoreChart);
