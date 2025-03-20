import React, { FC, useEffect, useState, useMemo, useRef } from 'react';
import { cloneDeep, isEqual } from 'lodash';
import { Storage } from '@/utils/storage';
import { storageEnum } from '@/service/enum/storageEnum';
import { D3DrawLine, EventEmitEnum } from '@/pages/monitoring/component/LineCoreChart/Core/draw';
import settingStore from '@/store/settingStore';
import lineStore from '@/store/lineStore';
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
  const stationLineList = useRef<any[]>([]);

  /**
   * @function
   * @desc 整理生成列车svg所需要的数据
   * @param trainStatusList
   */
  const formatTrainGroupData = (data: Pick<IProps, 'trainStatusList'>) => {
    if (data.trainStatusList.length === 0) {
      return [];
    }

    return data.trainStatusList.map((train) => {
      /**
       * direction
       * 0 上行 在下面 Y轴【偏小】的那个
       * 1 下行 在上面 Y轴【偏大】的那个
       *
       * driver_act     司机
       * train_num_act  列车号
       */
      const {
        direction,
        driver_act,
        train_num_act,
        train_number,
        depart_time: departTime,
        estimateTime,
        routeEdgeList,
        in_station,
        relation,
        in_trouble,
      } = train;
      const timeAlready = Date.now() - departTime;
      const timeEstimateTime = estimateTime * 1000;

      const trainNumShow = Storage.get(storageEnum.LINETRAINNUMSHOW) == 'management_level_display'
                            ? 'driver_act'
                            : Storage.get(storageEnum.LINETRAINNUMSHOW);
      const trianIconType = settingStore.lineSetting.trainNumType!;//Storage.get(storageEnum.LINETRAINICONTYPE);

      return {
        /** 上行/下行 */
        direction,
        trainId: `g-${train_num_act}`,
        /** 进过的路线 */
        routeEdgeList: routeEdgeList || [],
        /** 是否在站点中 */
        inStation: in_station,
        /** 触发还剩下多少时间 */
        timeAlready,
        /** 要求多少时间 */
        timeEstimateTime,
        estimateTime,
        userName: {
          text: driver_act,
        },
        trainInfo: {
          text: train[trainNumShow],
          fillColor: in_trouble ? lineStore.troubleTrainColor || '#fff' : '#fff',
          inTrouble: in_trouble,
          trainIconType: trianIconType || 'circleTrain',
        },
        /** 附加的额外信息 */
        trainOtherInfo: {
          ...train,
        },
        /** 关联信息 */
        relationInfo: {
          ...relation,
        },
      };
    });
  };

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
      /** 路线发生改变 */
      // debugger
      // if (svgGroupRef.current) {
      //   debugger
      //   svgGroupRef.current!.updateLineCode(payload.lineCode);
      //   setTimeout(() => {
      //     // lineStore.refreshLineChart();
      //   });
      // }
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
      stationList, stationNameList,
      yardList, maskList,
      spZoneList, textList,
    } = payload;

    /** 缓存circleList */
    circleListRef.current = cloneDeep(circleList);

    /** 执行渲染路线图 */
    renderMetro({
      circleList, routeList, stationList, stationNameList,
      yardList, maskList, spZoneList, textList,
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

  useEffect(() => {
    /** 关系表 */
    const { trainStatusList, stationRouteRelationList = [] } = props;
    console.log('trainStatusList', trainStatusList);
    // console.log(`
    //   关系表：${stationRouteRelationList}
    //   ---------
    //   实时更新的运动数据：${trainStatusList}
    // `);

    if (stationRouteRelationList.length === 0) {
      console.error('数据严重异常stationRouteRelationList为空!!');
      return;
    }

    /** 为正在工作中的人员添加路径信息和时间信息 */
    const newTrainStatusList = [...trainStatusList]
      .map((train) => {
        /**
         * recent_point   上一站
         * destination    目的地站
         */
        const { recent_point, destination } = train;
        
        // 检查 recent_point 和 destination 是否存在
        if (!recent_point || !destination) {
          console.error(
            `数据错误, 缺少 recent_point 或 destination`,
          );
          console.error('本条train数据:', train);
          return null; // 返回 null，过滤掉此train数据
        }

        /** 关系表中筛选符合条件的路径数据 */
        const target = stationRouteRelationList.find(
          (item) =>
            item.startPlatformCode === recent_point &&
            item.endPlatformCode === destination,
        );
        
        /**
         * 数据存在问题需要报警
         */
        if (!target) {
          console.error(
            `数据错误,没有destination为${train.destination}且recent_point为${train.recent_point}的数据`,
          );
          console.error('此时的train数据:', train);
          return train;
        }

        /** 获取到要经过的路线表 */
        train['relation'] = { ...target };
        train['routeEdgeList'] = target ? target.routeEdgeList : [];
        train['estimateTime'] = target?.['estimateTime'];
        return train;
      })
      .filter((i) => i);

    console.log('vehicleStatus:newTrainStatusList', newTrainStatusList);
    if (newTrainStatusList.length === 0) {
      console.warn(
        `缺少数据,请检查数据库数据，当前接口：prod-api/position/display/vehicleStatus  返回的数据为：`,
        JSON.stringify(trainStatusList),
      );
    }
    /** 整理生成列车svg所需要的数据 */
    const trainGroupData: any[] = formatTrainGroupData({
      trainStatusList: newTrainStatusList,
    });
    setTrainGroupData(trainGroupData);
    //
    // svgGroup && svgGroup.drawStationsGroup();
    /** 绘制站台 */
    svgGroupRef.current && svgGroupRef.current.drawStationsGroup();
    /** 更新列车移动 */
    svgGroupRef.current && trainGroupData.length > 0 && svgGroupRef.current.drawTrainsGroup(trainGroupData);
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

  /**
   * @function
   * @desc 渲染地铁路线
   */
  const renderMetro = ({
    circleList, routeList,
    stationList, stationNameList,
    yardList, maskList,
    spZoneList, textList,
  }: {
    circleList: any[];
    routeList: any[];
    stationList: any[];
    stationNameList: any[];
    yardList: any[];
    maskList: any[];
    spZoneList: any[];
    textList: any[];
  }) => {
    if (svgGroupRef.current) {
      svgGroupRef.current.svgRoot.selectAll('*').remove();
    }
    const { assistDebug } =  settingStore.lineSetting; //getLineSetting();

    const svgInstance = new D3DrawLine({
      svgId: '#metro-svg',
      routeList,
      stationList,
      circleList,
      stationNameList,
      stationLineList: stationLineList.current,
      yardList,
      maskList,
      spZoneList,
      textList,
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
