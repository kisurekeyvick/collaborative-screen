import React, { FC, useEffect, useState, useMemo, useRef } from 'react';
import { cloneDeep, isEqual } from 'lodash';
import { Storage } from '@/utils/storage';
import { storageEnum } from '@/service/enum/storageEnum';
// import { D3DrawLine, EventEmitEnum } from '@/pages/monitoring/component/LineCoreChart/Core/draw';
import { D3DrawLine, EventEmitEnum } from '@/lib/LineCore/index';
import { buildTrainStatusList, buildTrainGroupData } from '@/lib/LineCore/utils/index';
import { enumTheme } from '@/pages/monitoring/component/LineSetting/config'
import { ProjectModeEnum } from '@/lib/LineCore/type/index';

import settingStore from '@/store/settingStore';
import lineStore from '@/store/lineStore';
import appStore from '@/store/appStore'
import type { IVehicleStatus, IRouteEdgesJson, IYardDriverStatus } from '@/store/lineStore';
import { lineActionEnum } from '@/service/enum/lineActionEnum';
import { observer } from 'mobx-react-lite';
import './index.scss';

interface IProps {
  trainStatusList: IVehicleStatus[];
  stationRouteRelationList: IRouteEdgesJson[];
  onSubscrible: Function;
  yardDriver: IYardDriverStatus;
  waitingDriver: IYardDriverStatus;
  lineCode: string;
}

const Core: FC<IProps> = (props: IProps) => {
  /** 缓存svg实例 */
  const svgGroupRef = useRef<D3DrawLine | null>(null);
  const [theTrainGroupData, setTrainGroupData] = useState<Array<any>>([]);

  /** 存储的绘制数据(来自接口) */
  const circleListRef = useRef<any[]>([]);

  useEffect(() => {
    if (svgGroupRef.current) {
      /** 更新waitingDriver接口给到的数据 */
      svgGroupRef.current.updateOuterPayload({
        stateName: 'waitingDriver',
        payload: props.waitingDriver,
      });

      svgGroupRef.current.updateOuterPayload({
        stateName: 'yardDriver',
        payload: props.yardDriver,
      });
    }
  }, [props.waitingDriver, props.yardDriver]);

  useEffect(() => {
    if (!lineStore.lineAction) {
      return
    }

    const { action, payload } = lineStore.lineAction;
    if (action === lineActionEnum.ADAPTLINECHART) {
      /** 页面适应 */
      svgGroupRef.current?.pageReAdapter();
    } else if (action === lineActionEnum.EARLYWARN) {
      /** 列车喇叭，展示喇叭icon */
      earlywarnChart(payload);
    } else if (action === lineActionEnum.TRAINCOLORCHANGE) {
      /** 列车颜色发生变化 */
      trainColorChart(payload);
    } else if (action === lineActionEnum.LOCATIONLINECHART) {
      /** 点击司机列表、列车列表、站点列表，切换视图 */
      locationChart(payload);
    } else if (action === lineActionEnum.LINECODECHANGE) {
    
    } else if (action === lineActionEnum.REFRESHLINECHART) {
      /** 重新渲染路线图 */
      refreshChart(payload);
    }
  }, [lineStore.lineAction])

  /**
   * @function
   * @desc 列车警告，展示警告icon
   * @param payload 
   */
  const earlywarnChart = (payload: any) => {
    if (svgGroupRef.current) {
      svgGroupRef.current.updateOuterPayload({
        stateName: 'earlyWarnList',
        payload,
      });
    }
  }

  /**
   * @function
   * @desc 点击司机列表、列车列表、站点列表，切换视图
   * @param payload 
   * @returns 
   */
  const locationChart = (payload: any) => {
    const { choosedPerson: columnData, type: columnType } = payload;
    if (!columnData) {
      return;
    }

    if (columnType === 'station') {
      /** 如果选中的是站台 */
      const { platformCode } = columnData;
      const circle = circleListRef.current.find((circle) => circle.id === platformCode);
      circle && svgGroupRef.current?.locatePlateForm(circle);
    } else {
      /** 当选中的数据不为null的时候，那么就执行定位显示 */
      const { driver_act_code } = columnData;
      const groupData = theTrainGroupData.find(
        (item) => item.trainOtherInfo.driver_act_code === driver_act_code,
      );
      svgGroupRef.current?.locateTrain(groupData);
    }
  }

  /**
   * @function
   * @desc 列车颜色调整
   * @param payload 
   */
  const trainColorChart = (payload: any) => {
    // if (svgGroupRef.current) {
    //   const { normalColor, delayColor, stopColor } = payload;
    //   svgGroupRef.current.setTrainColor('normalColor', normalColor)
    //           .setTrainColor('delayColor', delayColor)
    //           .setTrainColor('stopColor', stopColor);
    // }
  }

  /**
   * @function
   * @desc 重新刷新路线图
   * @param payload 
   */
  const refreshChart = (payload: any) => {
    const {
      circleList, routeList,
      yardList,
      textList,
    } = payload;

    /** 缓存circleList */
    circleListRef.current = cloneDeep(circleList);

    /** 执行渲染路线图 */
    renderMetro({
      circleList, routeList,
      yardList, textList,
    });
  }

  // useEffect(()=> {
  //   if (storeSvgInstance.current) {
  //     storeSvgInstance.current.updateOuterPayload({
  //       stateName: 'earlyWarnList',
  //       payload: props.earlyWarnList,
  //     });
  //   }
  //   // 为配合新新版，移除待实现
  //   svgGroup && svgGroup.drawStationsGroup();
  // }, [props.earlyWarnList])

  /**
   * @function
   * @desc 整理生成列车svg所需要的数据
   * @param newTrainStatusList 
   * @returns 
   */
  const getTrainGroupData = (newTrainStatusList: any) => {
    const trainNumShow = Storage.get(storageEnum.LINETRAINNUMSHOW) == 'management_level_display'
        ? 'driver_act'
        : Storage.get(storageEnum.LINETRAINNUMSHOW);

    return buildTrainGroupData({
      trainStatusList: newTrainStatusList,
      trainNumShow,
      trianIconType: settingStore.lineSetting.trainNumType!,
      troubleTrainColor: lineStore.troubleTrainColor
    });
  }

  useEffect(() => {
    /** 关系表 */
    const { trainStatusList, stationRouteRelationList = [] } = props;
    if (stationRouteRelationList.length === 0) {
      console.error('数据严重异常stationRouteRelationList为空!!');
      return;
    }

    /** 
     * @desc 为正在工作中的人员添加路径信息和时间信息
     */
    const newTrainStatusList = buildTrainStatusList({
      trainStatusList, stationRouteRelationList
    });

    if (newTrainStatusList.length === 0) {
      console.warn(
        `缺少数据,请检查数据库数据，当前接口：prod-api/displayDataSupport/display/vehicleStatus  返回的数据为：`,
        JSON.stringify(trainStatusList)
      )
    }

    /** 
     * @desc 整理生成列车svg所需要的数据
     */
    const trainGroupData = getTrainGroupData(newTrainStatusList);
    setTrainGroupData(trainGroupData);

    if (svgGroupRef.current) {
      /** 绘制站台 */
      svgGroupRef.current.drawStationsGroup();
      /** 更新列车移动 */
      const displayKey = Storage.get(storageEnum.LINETRAINNUMSHOW)
      trainGroupData.length > 0 && svgGroupRef.current.drawTrainsGroup(trainGroupData, { displayKey })
    }
  }, [props.trainStatusList, lineStore.lineBasicData]);

  /**
   * @function
   * @desc 监听鼠标滑过
   * @param payload
   */
  const listenMouseMoveStation = (source: {
    action: EventEmitEnum;
    payload: any;
    [key: string]: any;
  }) => {
    /** 传递订阅的内容 */
    props.onSubscrible({
      action: source.action,
      payload: source.payload,
    });
  };

  const getStore = () => {
      return {
        appStore,
        settingStore,
        lineStore
      }
  }

  /**
   * @function
   * @desc 渲染地铁路线
   */
  const renderMetro = ({
    circleList, routeList,
    yardList,
    textList,
  }: {
    circleList: any[];
    routeList: any[];
    yardList: any[];
    textList: any[];
  }) => {
    if (svgGroupRef.current) {
      svgGroupRef.current.svgRoot.selectAll('*').remove();
    }
    const { assistDebug } =  settingStore.lineSetting; //getLineSetting();

    const svgInstance = new D3DrawLine({
      svgId: '#metro-svg',
      routeList,
      circleList,
      yardList,
      textList,
      enumTheme,
      mode: ProjectModeEnum.COLLABORATIVECENTER,
      getStore
    });
    /** 缓存svgInstance实例 */
    svgGroupRef.current = svgInstance;
    /** 绘制路线底图 */
    svgInstance.loadSvgBgGroup();
    /**
     * @desc 开启辅助设置，展示路线条
     */
    if(assistDebug){
      svgInstance.drawLinesGroup();
      svgInstance.drawCircleGroup();
    }

    // svgInstance.drawMaskGroup();
    // svgInstance.drawSpecialZoneGroup();
    // svgInstance.drawTextGroup();
    
    /** 绘制站台 */
    svgInstance.drawStationsGroup();
    /** 绘制列车(移动) */
    svgInstance.drawTrainsGroup();
    // TODO: 点击站台，展示人员信息
    // svgInstance.drawPersonInfoGroup();
    /** 初始化缩放事件 */
    svgInstance.initZoomEvent();

    /** D3路线图 事件监听 */
    svgInstance.eventEmit.subscribe(
      EventEmitEnum.MOUSEMOVELINESTATION,
      listenMouseMoveStation,
    );

    svgInstance.eventEmit.subscribe(
      EventEmitEnum.MOUSEMOVEYARDSTATION,
      listenMouseMoveStation,
    );
  };

  return (
    <div className="line-d3-component">
      <svg
        className="metro-svg"
        id="metro-svg"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        stroke="null"
        style={{
          margin: '0px',
          padding: '0px',
        }}></svg>
    </div>
  );
};

export default observer(Core);