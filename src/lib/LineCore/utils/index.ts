/**
 * @function
 * @desc 为正在工作中的人员添加路径信息和时间信息
 * @param param0 
 * @returns 
 */
export const buildTrainStatusList = ({
    trainStatusList, stationRouteRelationList
}: any) => {
    return [...trainStatusList]
      .map((train) => {
        const { recent_point, destination } = train;
        if (!recent_point || !destination) {
          console.error(`数据错误, 缺少 recent_point 或 destination`);
          console.error('本条train数据:', train);
          return null;
        }
        const target = stationRouteRelationList.find(
          (item: any) =>
            item.startPlatformCode === recent_point &&
            item.endPlatformCode === destination,
        );
        if (!target) {
          console.error(
            `数据错误,没有destination为${train.destination}且recent_point为${train.recent_point}的数据`,
          );
          console.error('此时的train数据:', train);
          return null;
        }
        train['relation'] = { ...target };
        train['routeEdgeList'] = target ? target.routeEdgeList : [];
        train['estimateTime'] = target?.['estimateTime'];
        return train;
      })
      .filter(i => i !== null);
}

/**
 * @function
 * @desc 整理生成列车svg所需要的数据
 * @param param0 
 * @returns 
 */
export const buildTrainGroupData = ({
    trainStatusList,
    trainNumShow,
    trianIconType,
    troubleTrainColor
}: {
    trainStatusList: any[]
    trainNumShow: string
    trianIconType: any
    troubleTrainColor: any
}) => {
    if (trainStatusList.length === 0) {
      return [];
    }

    return trainStatusList.map((train: any) => {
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
          fillColor: in_trouble ? troubleTrainColor || '#fff' : '#fff',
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
}

