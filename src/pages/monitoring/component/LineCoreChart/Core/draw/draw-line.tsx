import * as d3 from 'd3';
import { Modal } from 'antd';
import { Env as env } from '@/api/env';
import { G, Path, SVG, Timeline } from '@svgdotjs/svg.js';
import {
  logoPath,
  trainPathL,
  trainPathR,
  getYCoordinate,
  trainPath,
  waitingDriverIconPath,
  yardDriver198IconPath,
  yardDriver199IconPath,
  trainWarning,
  buildTrainTroubleIcon,
  buildEarlyWarnIcon,
  buildTrainBottomBar,
} from './config';
import EventEmitter from '@/utils/eventEmitter';
import {
  storageEnum,
  storageEnumDefaultValue,
} from '@/service/enum/storageEnum';
import { Storage } from '@/utils/storage';
import { svgPathProperties } from 'svg-path-properties';
import appStore from '@/store/appStore';
import settingStore from '@/store/settingStore';
import { cloneDeep } from 'lodash';
import type { IStationStatus } from '@/store/lineStore';
import lineStore from '@/store/lineStore';
import { enumTheme } from '@/pages/monitoring/component/LineSetting/config';

export interface IDrawLine {
  svgId: string;
  routeList: Array<any>;
  stationList: Array<any>;
  circleList: Array<any>;
  stationNameList: Array<any>;
  stationLineList: Array<any>;
  yardList: Array<any>;
  maskList: Array<any>;
  spZoneList: Array<any>;
  textList: Array<any>;
}

export interface IOuterPayload {
  waitingDriver: {
    [key: string]: Array<{
      nickname: string;
      username: string;
    }>;
  };
  yardDriver: {
    [key: string]: Array<{
      nickname: string;
      username: string;
    }>;
  };
  earlyWarnList: any[];
}

type outerPayloadKey = keyof IOuterPayload;
type ID3Selection = d3.Selection<any, unknown, HTMLElement, any>;

/** 人员信息卡片的id名 */
const personGroupId = 'personInfo';
/** 单辆列车的class名字 */
const trainItemClassName = 'trainGroup-item';

export enum EventEmitEnum {
  /** 鼠标滑过车站 */
  MOUSEMOVELINESTATION = 'MOUSEMOVELINESTATION',
  /** 鼠标滑过车库 */
  MOUSEMOVEYARDSTATION = 'MOUSEMOVEYARDSTATION',
}

export class D3DrawLine {
  /** 列车参数配置 */
  static readonly TRAIN_OFFSET_DISTANCE = 42;
  static readonly TRAIN_SCALE_RATIO = 1.5; // 列车整体缩放倍数

  svgRoot: d3.Selection<any, unknown, HTMLElement, any>;

  /** 渲染的内容 start */
  routeList: Array<any> = [];
  stationList: Array<any> = [];
  circleList: Array<any> = [];
  stationNameList: Array<any> = [];
  stationLineList: Array<any> = [];
  yardList: Array<any> = [];
  maskList: Array<any> = [];
  spZoneList: Array<any> = [];
  textList: Array<any> = [];
  /** 渲染的内容 end */

  metroGroup: ID3Selection;
  personInfoGroup: ID3Selection | null = null;
  stationTableGroup: ID3Selection | null = null;
  trainInfoGroup: ID3Selection | null = null;
  circleGroup: ID3Selection | null = null;
  stationsGroup: ID3Selection | null = null;
  yardGroup: ID3Selection | null = null;
  iconGroup: ID3Selection | null = null;
  zoom: d3.ZoomBehavior<Element, unknown> | null = null;
  zoomEvent: d3.Selection<any, unknown, HTMLElement, any> | null = null;

  /** 路线 */
  lineCode: string;
  /** 【列车的长度】为30 */
  trainLenth: number = 30;
  /** 整体放大比例 */
  coordScale = 1;
  /** X 轴缩小比例 */
  coordScaleX = 1;
  /** 伸缩比例 */
  scaleInfo = {
    /** 放大缩小几倍 */
    scale: 1,
    /** X轴偏移量 */
    offsetX: 0,
    /** y轴偏移量 */
    offsetY: 0,
  };

  animateList: Array<any> = [];
  /** 外部更新的数据 */
  outerPayload: IOuterPayload = {
    waitingDriver: {},
    yardDriver: {},
    earlyWarnList: [],
  };
  eventEmit: EventEmitter;

  constructor({
    svgId,
    routeList,
    stationList,
    circleList,
    stationNameList,
    stationLineList,
    yardList,
    maskList,
    spZoneList,
    textList,
    lineCode,
  }: IDrawLine) {
    /** 事件订阅 */
    this.eventEmit = new EventEmitter();
    /** 根部svg */
    this.svgRoot = d3.select(svgId);
    /** 轨道路线 */
    this.routeList = routeList;
    /** 站台 */
    this.stationList = stationList;
    /** 站台间的圆点 */
    this.circleList = circleList;
    /** 站台名称 */
    this.stationNameList = stationNameList;
    /** 站台白线 */
    this.stationLineList = stationLineList;
    /** 车库绘制 */
    this.yardList = yardList;
    /** 路线 */
    this.lineCode = lineCode;

    this.spZoneList = spZoneList;
    this.maskList = maskList;
    /** 文字 */
    this.textList = textList;
    // this.tspanList = tspanList;

    /** 地铁group */
    d3.select(`#metroGroup`).remove();
    this.metroGroup = this.svgRoot.append('g').attr('id', 'metroGroup');
    /** 添加整个svg的监听 */
    this.listenTotalSvgClick();
  }

  /**
   * @function
   * @desc 设置列车颜色的方法【yao】
   */
  /**
   * 设置列车主色调（适用于 trainViewType 0 和 1）
   */
  setTrainColor(trainId: string, trainViewType: number, color: string) {
    switch (trainViewType) {
      case 0: {
        const halfUpper = SVG('#' + trainId + '_halfCircleUpper');
        if (halfUpper) {
          halfUpper.fill(color);
        }
        break;
      }
      case 1: {
        const path3 = SVG('#' + trainId + '_path3');
        if (path3) {
          path3.fill(color).stroke({ color, width: 0 });
        }
        break;
      }
      default:
        break;
    }
  }

  /**
   * 获取合法的 [x, y] 坐标，如果方向不符则回退
   */
  private getValidatedPushPoint(
    points: string[],
    newX: number,
    newY: number,
    direction: number,
    context: string = ''
  ): [number, number] | null {
    if (points.length >= 2) {
      const prevX = Number(points[points.length - 2]);
      const prevY = Number(points[points.length - 1]);

      if (direction === 0 && newX < prevX) {
        console.error(
          `❌[${context}] 上行方向X值校验错误：prevX=${prevX}, newX=${newX}`
        );
        return null;
      } else if (direction !== 0 && newX > prevX) {
        console.error(
          `❌[${context}] 下行方向X值校验错误：prevX=${prevX}, newX=${newX}`
        );
        return null;
      }
    }

    return [newX, newY];
  }

  /**
   * @function
   * @desc 更新外部传进来的数据
   * @param param0
   */
  updateOuterPayload = ({
    stateName,
    payload,
  }: {
    stateName: outerPayloadKey;
    payload: any;
  }) => {
    Object.assign(this.outerPayload, {
      [stateName]: payload,
    });

    if (stateName === 'waitingDriver' || stateName === 'yardDriver') {
      this.updateStationWorkerGroup();
    }

    if (stateName === 'earlyWarnList') {
      // 为配合新新版，移除待实现
      // this.drawStationsGroup();
    }
  };

  /**
   * @function
   * @desc 配置并返回缩放事件
   * @returns
   */
  initZoomEvent = () => {
    /** 配置缩放事件 */
    const zoom = d3
      .zoom()
      .scaleExtent([0.6, 15])
      .on('zoom', (event) => {
        /** 缩放的关键 */
        this.metroGroup.attr('transform', event.transform);
      });

    this.zoom = zoom;
    this.zoomEvent = this.svgRoot.call(this.zoom);
    /** 适配全屏 */
    const { offsetX, offsetY, scale } = this.toFillFullScreen();
    Object.assign(this.scaleInfo, {
      scale: scale,
      offsetX: offsetX,
      offsetY: offsetY,
    });

    this.zoomEvent
      .transition()
      .duration(0)
      .call(
        zoom.transform,
        d3.zoomIdentity.translate(offsetX, offsetY).scale(scale)
      );

    return this.zoomEvent;
  };

  /**
   * @function
   * @desc 界面重新适配全屏
   */
  pageReAdapter = () => {
    const { offsetX, offsetY, scale } = this.toFillFullScreen();
    /** 读取适配全屏的参数 */
    // const { offsetX, offsetY, scale } = this.scaleInfo;
    this.zoomEvent!.transition()
      .duration(400)
      .call(
        this.zoom!.transform,
        d3.zoomIdentity.translate(offsetX, offsetY).scale(scale)
      );
  };

  /**
   * @function
   * @desc 适配全屏
   */
  toFillFullScreen = () => {
    /** 真实情况下的内容信息 */
    const defaultScaleInfo = {
      scale: 1, //默认缩放1
      /** 缩放比例为1下，SVG的尺寸指定 */
      svgWidth: 1920,
      svgHeight: 720,
      /** 如果没有超过该数值，则不做X轴偏移 */
      offsetXVal: 0,
    };

    /** svg外壳宽度 */
    const rootSvgHeight = this.svgRoot.node().getBoundingClientRect().height;
    const rootSvgWidth = this.svgRoot.node().getBoundingClientRect().width;
    const rootSvgX = this.svgRoot.node().getBoundingClientRect().x;
    const rootSvgY = this.svgRoot.node().getBoundingClientRect().y;

    /** svg真实内容宽度 */
    // const metroHeight = this.metroGroup.node().getBoundingClientRect().height;
    // const metroWidth = this.metroGroup.node().getBoundingClientRect().width;
    // const metroX = this.metroGroup.node().getBoundingClientRect().x;
    // const metroY = this.metroGroup.node().getBoundingClientRect().y;

    /** 缩放比例 */
    let scale = (rootSvgWidth - 40) / defaultScaleInfo.svgWidth;

    /** 此时宽度是绝对小于rootSvgWidth的 */
    const templateHeight = scale * defaultScaleInfo.svgHeight;
    const preScale = scale;
    /** 缩小比例后,Y轴坐标依旧偏高 */
    if (templateHeight > rootSvgHeight) {
      const newScale = rootSvgHeight / defaultScaleInfo.svgHeight;
      /** 取最小值 */
      scale = Math.min(preScale, newScale);
    }

    /** 计算X轴偏移量 */
    const offsetX = (rootSvgWidth - defaultScaleInfo.svgWidth * scale) / 2;
    /** 往Y偏向 */
    const offsetY = (rootSvgHeight - defaultScaleInfo.svgHeight * scale) / 2;

    return {
      offsetX: offsetX,
      offsetY: offsetY,
      scale: scale,
    };
  };

  /**
   * @function
   * @desc 加载svg文件作为背景
   */
  loadSvgBgGroup = async () => {
    /** 路线组 */
    this.metroGroup.append('g').attr('id', 'svgBgGroup');

    /** svgBgGroup */
    const svgBgGroup = SVG('#svgBgGroup');
    const theme = '_' + (appStore.lineTheme.themeType || enumTheme.default);
    /** reading svg backgroud in suitable theme */
    const svgValue = './line/lineSVG_' + lineStore.lineCode + theme + '.svg';
    console.warn(
      `%c当前切换路线底图为：${svgValue}`,
      'background: #071834; color: #fff; padding: 12px 12px; border-radius: 4px; font-weight: 600; font-size: 24px;'
    );

    const response = await fetch(svgValue);
    if (!response.ok) {
      throw new Error('Failed to load the SVG file.');
    }
    const svgText = await response.text();

    const loadedSvg = SVG().svg(svgText);
    loadedSvg.size(1920, 720);
    loadedSvg.addTo(svgBgGroup);
  };

  /**
   * @function
   * @desc 绘制路线
   * @param color 默认为粉色 #924d98
   */
  drawLinesGroup = (color: string = '#924d98') => {
    /** 路线组 */
    const linesGroup = this.metroGroup.append('g').attr('id', 'linesGroup');

    const routeList = this.routeList.map((route) => {
      Object.assign(route, {
        edgeSx: (route.edgeSx * this.coordScale) / this.coordScaleX,
        edgeSy: route.edgeSy * this.coordScale,
        edgeEx: (route.edgeEx * this.coordScale) / this.coordScaleX,
        edgeEy: route.edgeEy * this.coordScale,
      });
      return route;
    });

    const seenIds = new Set();
    /** 赋值line标签属性 */
    routeList.forEach((route) => {
      const {
        strokeWidth,
        edgeId,
        x1,
        y1,
        x2,
        y2,
        stroke,
        fill,
        dasharray,
        isEndpoint,
      } = route;

      if (seenIds.has(edgeId)) {
        console.error('存在edgeId重复,请检查数据!:', edgeId);
        return;
      } else {
        seenIds.add(edgeId);
      }

      linesGroup
        .append('line')
        .attr('fill', fill)
        .attr('id', edgeId)
        .attr('edgeId', edgeId)
        .attr('stroke-width', 1)
        .attr('x1', x1)
        .attr('y1', y1)
        .attr('x2', x2)
        .attr('y2', y2)
        .attr('stroke', '#00ff00')
        .attr('stroke-dasharray', dasharray)
        .attr(
          'stroke-linecap',
          dasharray ? 'butt' : isEndpoint ? 'butt' : 'round'
        );
    });
  };

  /**
   * @function
   * @desc 绘制站台
   */
  drawStationsGroup = () => {
    if (!this.stationsGroup) {
      this.stationsGroup = this.metroGroup
        .append('g')
        .attr('id', 'stationsGroup');
    }
    /** 绘制站台对象 */
    const stationPathGroup = SVG('#' + 'stationsGroup');
    // stationPathGroup.clear();

    const stationStatusList = cloneDeep(lineStore.stationStatusList);

    /** 依次渲染站台 */
    stationStatusList.forEach((station: IStationStatus) => {
      const { platform } = station;

      //保存所有 有用的值
      const platform_svg_id = platform;

      if (SVG('#' + platform_svg_id + '_Group')) {
        //终于看开爱回不来
        // console.info("终于看开爱回不来")

        //集合啦
        /**
          platform_svg_id+"_platformDoorL"
          platform_svg_id+"_platformDoorR"
          platform_svg_id+"_passengerFlow-1"
          platform_svg_id+"_passengerFlow-2"
          platform_svg_id+"_passengerFlow-3"
          platform_svg_id+"_passengerFlow-4"
          platform_svg_id+"_passengerFlow-5"
          platform_svg_id+"_passengerFlow-6"
          platform_svg_id+"_staff_Numbers"
          platform_svg_id+"_staff_Group"        
          platform_svg_id+"_speaker-1"
          platform_svg_id+"_speaker-2"
          platform_svg_id+"_speaker-3"      
        */

        // Deal with the platform color select
        let platformDoorColor = '#b3b3b3';
        let platformDoorTranslateX = 0;
        if (station.platformScreenDoorStatus === '打开') {
          platformDoorTranslateX = 2;
          platformDoorColor = '#00CC00';
        } else if (station.platformScreenDoorStatus === '关闭') {
          platformDoorTranslateX = 0;
          platformDoorColor = '#b3b3b3';
        }

        //刷新屏蔽门
        SVG('#' + platform_svg_id + '_platformDoorL')
          .fill(platformDoorColor)
          .transform({ translateX: 0 - platformDoorTranslateX });
        SVG('#' + platform_svg_id + '_platformDoorR').fill(platformDoorColor);
        //【TODO:】右门不动左门动

        // 刷新喇叭
        let speaker_color = '#b2b2b2';
        if (station.earlywarn != null && station.earlywarn.length > 0) {
          speaker_color = '#FF6600';
        }

        SVG('#' + platform_svg_id + '_speaker-1').fill(speaker_color);
        SVG('#' + platform_svg_id + '_speaker-2').fill(speaker_color);
        SVG('#' + platform_svg_id + '_speaker-3').fill(speaker_color);

        // 刷新客流
        let passengerFlow_rect_color_list = [
          '#b2b2b2',
          '#b2b2b2',
          '#b2b2b2',
          '#b2b2b2',
          '#b2b2b2',
          '#b2b2b2',
        ];

        SVG('#' + platform_svg_id + '_passengerFlow-1').fill(
          passengerFlow_rect_color_list[0]
        );
        SVG('#' + platform_svg_id + '_passengerFlow-2').fill(
          passengerFlow_rect_color_list[1]
        );
        SVG('#' + platform_svg_id + '_passengerFlow-3').fill(
          passengerFlow_rect_color_list[2]
        );
        SVG('#' + platform_svg_id + '_passengerFlow-4').fill(
          passengerFlow_rect_color_list[3]
        );
        SVG('#' + platform_svg_id + '_passengerFlow-5').fill(
          passengerFlow_rect_color_list[4]
        );
        SVG('#' + platform_svg_id + '_passengerFlow-6').fill(
          passengerFlow_rect_color_list[5]
        );

        // 刷新在岗人员数字

        const staff_Numbers = SVG('#' + platform_svg_id + '_staff_Numbers');
        staff_Numbers.clear();

        const staff_Group = SVG('#' + platform_svg_id + '_staff_Group');

        if (station.onDutyStaffNumbers != '-1') {
          SVG()
            .text(station.onDutyStaffNumbers || '')
            .font({ 'font-size': 3, 'font-weight': '600', fill: '#FFFFFF' })
            .cx(staff_Group.bbox().cx)
            .cy(staff_Group.bbox().cy - 4)
            .id(platform_svg_id + '_staff_Numbers')
            .addTo(staff_Numbers);
        }

        //直接撤
        return;
      }

      const platformCenter = this.circleList.find(
        (circle) => circle.id === platform + '_CENTER_01'
      );

      if (!platformCenter) {
        console.error('渲染站台错误:找不到' + platform + '_CENTER_01');
        return;
      }

      // Data format and position calculate
      const platform_cx = Number(platformCenter?.cx || '0');
      const platform_cy = Number(platformCenter?.cy || '0');

      const dis_A = Number(platformCenter?.dis_A || '0');
      const dis_B = Number(platformCenter?.dis_B || '0');

      const passager_rect_height = Number(platformCenter?.height || '0');
      const passager_rect_width = Number(platformCenter?.width || '0');
      const yRight = Number(platformCenter?.yRight || '0');
      const lRight = Number(platformCenter?.lRight || '0');

      const speaker_cx =
        platformCenter.horn === 'right'
          ? platform_cx + dis_A
          : platform_cx - dis_A;
      const speaker_cy = platform_cy;

      const staff_cx =
        platformCenter.horn === 'right'
          ? platform_cx + dis_B
          : platform_cx - dis_B;
      const staff_cy =
        platformCenter.horn === 'right' ? platform_cy - 5 : platform_cy + 7;

      const passager_rect_cx =
        platformCenter.horn === 'right'
          ? platform_cx + dis_A
          : platform_cx - dis_A;
      const passager_rect_cy =
        platformCenter.horn === 'right'
          ? platform_cy - yRight
          : platform_cy + lRight;
      const passager_rect_rotate = platformCenter.horn === 'right' ? 0 : 180;

      // 站台组
      const platformGroup = SVG().group();

      // 绘制屏蔽门
      const platformDoorGroup = SVG().group();
      SVG()
        .path(
          'M13.1,34.06h10.7v1h-10.7c-.17,0-.3-.13-.3-.3v-.4c0-.17.13-.3.3-.3Z'
        )
        .fill('#b3b3b3')
        // .translate(0 - 0, 0)
        .id(platform_svg_id + '_platformDoorL')
        .addTo(platformDoorGroup);
      SVG()
        .path(
          'M25.1,34.06h10.7v1h-10.7c-.17,0-.3-.13-.3-.3v-.4c0-.17.13-.3.3-.3Z'
        )
        .fill('#b3b3b3')
        .id(platform_svg_id + '_platformDoorR')
        // .translate(0, 0)
        .translate(60.6, 69.12)
        .transform({ rotate: 180 })
        .addTo(platformDoorGroup);
      //Add to platform group.
      platformGroup.add(platformDoorGroup);

      // 绘制喇叭
      let speaker_color_init = '#b3b3b3';
      const speakerGroup = SVG().group();

      //喇叭赋能
      speakerGroup.on('click', () => {
        const real_station = lineStore.stationStatusList.find(
          (station) => station.platform === platform_svg_id
        );
        if (!real_station) {
          return;
        }

        if (
          real_station.earlywarn != null &&
          real_station.earlywarn.length > 0
        ) {
          const contents = real_station?.earlywarn;
          Modal.warning({
            width: 700,
            title: '行车预警',
            content: (
              <>
                <ul>
                  {contents.map((c: string) => (
                    <li>{c}</li>
                  ))}
                </ul>
              </>
            ),
          });
        }
      });

      SVG()
        .polygon('41.13 33.66 41.13 35.66 42.6 36.66 42.6 32.66 41.13 33.66')
        .fill(speaker_color_init)
        .id(platform_svg_id + '_speaker-1')
        .addTo(speakerGroup);
      SVG()
        .path('M44.1,34.66c0,.55-.45,1-1,1v-2c.55,0,1,.45,1,1Z')
        .fill(speaker_color_init)
        .id(platform_svg_id + '_speaker-2')
        .addTo(speakerGroup);

      SVG()
        .rect()
        .x('39.6')
        .y('33.66')
        .width('2')
        .height('2')
        .radius(0.5, 0.5)
        .fill(speaker_color_init)
        .id(platform_svg_id + '_speaker-3')
        .addTo(speakerGroup);

      // Add to platform group.
      platformGroup.add(speakerGroup);

      // 绘制客流
      let passengerFlow_rect_color_init = '#b2b2b2';

      const passengerFlowGroup = SVG().group();
      SVG()
        .rect()
        .width(passager_rect_width)
        .height(0.88)
        .x(40.3)
        .y(29.74)
        .fill(passengerFlow_rect_color_init)
        .id(platform_svg_id + '_passengerFlow-1')
        .addTo(passengerFlowGroup);
      SVG()
        .rect()
        .width(passager_rect_width)
        .height(0.88)
        .x(40.3)
        .y(28.52)
        .fill(passengerFlow_rect_color_init)
        .id(platform_svg_id + '_passengerFlow-2')
        .addTo(passengerFlowGroup);
      SVG()
        .rect()
        .width(passager_rect_width)
        .height(0.88)
        .x(40.3)
        .y(27.31)
        .fill(passengerFlow_rect_color_init)
        .id(platform_svg_id + '_passengerFlow-3')
        .addTo(passengerFlowGroup);
      SVG()
        .rect()
        .width(passager_rect_width)
        .height(0.88)
        .x(40.3)
        .y(26.09)
        .fill(passengerFlow_rect_color_init)
        .id(platform_svg_id + '_passengerFlow-4')
        .addTo(passengerFlowGroup);
      SVG()
        .rect()
        .width(passager_rect_width)
        .height(0.88)
        .x(40.3)
        .y(24.88)
        .fill(passengerFlow_rect_color_init)
        .id(platform_svg_id + '_passengerFlow-5')
        .addTo(passengerFlowGroup);
      SVG()
        .rect()
        .width(passager_rect_width)
        .height(0.88)
        .x(40.3)
        .y(23.66)
        .fill(passengerFlow_rect_color_init)
        .id(platform_svg_id + '_passengerFlow-6')
        .addTo(passengerFlowGroup);

      // Resize passengerFlowGroup by passager_rect_height
      const passager_rect_scale =
        passager_rect_height / passengerFlowGroup.bbox().height;

      // Add to platform group.
      platformGroup.add(passengerFlowGroup);

      // 绘制在岗人数
      const staffGroup = SVG()
        .group()
        .id(platform_svg_id + '_staff_Group');
      const staffColor =
        (appStore.lineTheme.themeType || enumTheme.default) === 'default'
          ? '#FFFFFF'
          : '#676b95';
      SVG()
        .path(
          'M7.95,28.51c0,.56-.45,1.02-1.02,1.02s-1.02-.45-1.02-1.02.45-1.02,1.02-1.02,1.02.45,1.02,1.02Z'
        )
        .fill(staffColor)
        .addTo(staffGroup);
      SVG()
        .path('M8.8,31.96h-3.73c0-1.12.83-2.03,1.86-2.03s1.86.91,1.86,2.03Z')
        .fill(staffColor)
        .addTo(staffGroup);

      // 提前登场
      staffGroup.center(staff_cx, staff_cy);
      SVG()
        .group()
        .id(platform_svg_id + '_staff_Numbers')
        .addTo(staffGroup);

      // Add to platform group.
      platformGroup.add(staffGroup);

      // 调整各项位置
      platformDoorGroup.center(platform_cx, platform_cy);
      passengerFlowGroup
        .center(passager_rect_cx, passager_rect_cy)
        .transform({ rotate: passager_rect_rotate })
        .scale(passager_rect_scale);

      speakerGroup.center(speaker_cx, speaker_cy);

      //分配id
      platformGroup.id(platform_svg_id + '_Group');
      // 进场
      stationPathGroup.add(platformGroup);
    });
  };

  /**
   * @function
   * @desc 绘制车库
   */
  drawYardGroup() {
    /** 绘制车库组 */
    const yardGroup: ID3Selection = this.metroGroup
      .append('g')
      .attr('id', 'yardGroup');

    this.yardList.forEach((yardItem) => {
      const { id, textList, path } = yardItem;
      const yard = yardGroup.append('g').attr('id', id);

      yard
        .append('path')
        .attr('d', path.d)
        .attr('id', id)
        .attr('fill', path.fill)
        .attr('stroke-width', path.strokewidth)
        .attr('stroke-miterlimit', path.strokemiterlimit);

      textList.forEach((textItem: any) => {
        const { transform, text } = textItem;
        yard
          .append('text')
          .attr('transform', transform)
          .attr('fill', textItem.fill)
          .attr('font-size', textItem.fontsize)
          .text(text);
      });
    });

    this.yardGroup = yardGroup;

    /** 车库yard点击监听 */
    this.listenYardMouseDown();
  }

  /**
   * @function
   * @desc 绘制文字
   */
  // drawTextGroup = () => {
  //   const textGroup = this.metroGroup
  //     .append("g")
  //     .attr("id", "textGroup")

  //   this.textList.forEach((textItem) => {
  //     const { transform, fontFamily, fontSize, text } = textItem;
  //     textGroup.append('text')
  //       .attr("transform", transform)
  //       .attr("font-size", fontSize)
  //       .attr("font-family", fontFamily)
  //       .attr('fill', '#fff')
  //       .text(text);
  //   });

  //   this.tspanList.forEach((textItem) => {
  //     const { x, y, fontFamily, fontSize, text } = textItem;
  //     textGroup.append('tspan')
  //       .attr("x", x)
  //       .attr("y", y)
  //       .attr("font-size", fontSize)
  //       .attr("font-family", fontFamily)
  //       .text(text);
  //   });
  // }

  /**
   * @function
   * @desc 绘制文字
   * @param strokeColor
   * @param fillColor
   */
  drawTextGroup = () => {
    this.metroGroup.append('g').attr('id', 'textGroup');

    /** 文字组 */
    const textGroup = SVG('#textGroup');

    this.textList.forEach((textItem) => {
      const textInstance = SVG()
        .text(textItem.text)
        .font({
          size: textItem.fontSize,
          fill: textItem.textColor,
          'text-anchor': 'middle',
          'font-weight': '800',
          'text-decoration': textItem.underline ? 'underline' : 'none',
        })
        .attr({
          'writing-mode': textItem.vertical ? 'vertical-lr' : 'horizontal-tb',
          x: 0,
          y: 0,
        })
        .cx(textItem.cx)
        .cy(textItem.cy);

      textGroup.add(textInstance);
    });
  };
  /**
   * @function
   * @desc 绘制遮罩
   * @param strokeColor
   * @param fillColor
   */
  // drawMaskGroup = () => {
  //   this.metroGroup.append('g').attr('id', 'maskGroup');

  //   /** 遮罩组 */
  //   const maskGroup = SVG('#maskGroup');

  //   this.maskList.forEach((maskItem) => {
  //     // 获取矩形和文本的尺寸
  //     const rect = SVG()
  //       .rect(maskItem.width, maskItem.height)
  //       .fill({ color: maskItem.fillColor, opacity: maskItem.fillOpacity })
  //       .x(maskItem.x)
  //       .y(maskItem.y)
  //       .radius(maskItem.radius)
  //       .stroke({ width:maskItem.strokeWidth, color: maskItem.strokeColor, opacity: maskItem.strokeOpacity });
  //     const rectBox = rect.bbox();
  //     const textCX = rectBox.x + rectBox.width / 2;
  //     const textCY = rectBox.y + rectBox.height / 2;

  //     const text = SVG()
  //       .text(maskItem.text)
  //       .font({
  //         size: maskItem.fontSize,
  //         fill: maskItem.textColor,
  //         opactiy: maskItem.textOpacity,
  //       })
  //       .cx(textCX)
  //       .cy(textCY);

  //     maskGroup.add(rect).add(text);
  //   });
  // };

  /**
   * @function
   * @desc 绘制特殊区域标志
   * @param strokeColor
   * @param fillColor
   */
  // drawSpecialZoneGroup = () => {
  //   this.metroGroup.append('g').attr('id', 'specialZoneGroup');

  //   /** 特殊区域标志组 */
  //   const specialZoneGroup = SVG('#specialZoneGroup');
  //   console.warn(this.spZoneList)

  //   this.spZoneList.forEach((spZoneItem) => {

  //     if(spZoneItem.type === 0){

  //       const gradient = SVG().gradient('linear', function(add) {
  //           add.stop(0, '#fce118', 1);
  //           add.stop(100, '#fce118', 0);
  //       }).from(0, 0).to(1, 0);
  //       const rect = SVG().rect(30, 180).fill(gradient).center(spZoneItem.cx,spZoneItem.cy).scale((spZoneItem.mirror?-1:1)*spZoneItem.scale||1,spZoneItem.scale||1);

  //       const sp_path = SVG().path('M 35 -100 L 25 -90 L 0 -90 L 0 90 L 25 90 L 35 100')
  //       .stroke({ color: '#ff9900', width: 5, linecap: 'butt', linejoin: 'miter' })
  //       .fill('none').center(spZoneItem.cx,spZoneItem.cy).scale((spZoneItem.mirror?-1:1)*spZoneItem.scale||1,spZoneItem.scale||1);

  //       specialZoneGroup.defs().add(gradient);
  //       specialZoneGroup.add(rect).add(sp_path);
  //     }else if(spZoneItem.type === 1){

  //       const arrowGroup = SVG().group();

  //       /** 上下行标志 */
  //       const arrowPath = 'M 0 0 L 40 0 L 28 11 L 30 4 L 0 4 Z';
  //       const arrow = SVG().path(arrowPath)
  //         .fill('red')
  //         .scale(spZoneItem.mirror?-1:1);

  //       const arrowText = SVG().text(spZoneItem.text||"").fill('red').font({"font-size":"14px",'text-anchor': 'middle',"font-weight":"800"}).translate(16,25)

  //       arrowGroup.add(arrow).add(arrowText);
  //       arrowGroup.center(spZoneItem.cx,spZoneItem.cy).scale(spZoneItem.scale||1);

  //       specialZoneGroup.add(arrowGroup);
  //     }
  //   });
  // };

  /**
   * @function
   * @desc 绘制站台中心标识
   * @param strokeColor
   * @param fillColor
   */
  drawCircleGroup = (
    strokeColor: string = '#924d98',
    fillColor: string = '#34ade5'
  ) => {
    this.metroGroup.append('g').attr('id', 'circleGroup');

    /** svg组 */
    const circleGroup = SVG('#circleGroup');

    /** 赋值circle标签属性 */
    this.circleList.forEach((circle) => {
      let {
        strokeWidth,
        edgeId,
        id,
        cx,
        cy,
        r,
        stroke,
        fill,
        direction,
        circleType,
      } = circle;
      cx = Number(cx);
      cy = Number(cy);
      direction = direction ? Number(direction) : 0;
      if (circleType === 'triangle') {
        var side = Number(r) * 2; // 三角形的边长
        var height = (side * Math.sqrt(3)) / 2;

        var p1x, p1y, p2x, p2y, p3x, p3y;

        if (direction === 0) {
          p1x = cx + height / 2;
          p1y = cy; // 右
          p2x = cx - height / 2;
          p2y = cy - side / 2; // 左
          p3x = cx - height / 2;
          p3y = cy + side / 2; // 左
        } else {
          p1x = cx - height / 2;
          p1y = cy; // 左
          p2x = cx + height / 2;
          p2y = cy - side / 2; // 右
          p3x = cx + height / 2;
          p3y = cy + side / 2; // 右
        }

        var triangle = SVG()
          .polygon(`${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}`)
          .fill(fill);
        circleGroup.add(triangle);
      } else {
        const circleInstance = SVG()
          .circle(r * 2)
          .fill('#FF0000')
          .cx(cx)
          .cy(cy)
          .id(id);
        circleGroup.add(circleInstance);
      }
    });
  };

  /**
   * @function
   * @desc 更新车站执勤人员icon
   */
  updateStationWorkerGroup() {
    const { waitingDriver, yardDriver } = this.outerPayload;

    /** 清空一遍内容 */
    d3.select(`#iconGroup`).remove();
    this.iconGroup = this.metroGroup.append('g').attr('id', 'iconGroup');

    /** 绘制站台人员icon */
    waitingDriver &&
      Object.keys(waitingDriver).forEach((platformCode) => {
        /** SVGjs对象 */
        const staGroup = SVG('#' + 'stationsGroup');
        const sta = staGroup.find('#' + platformCode + '_Group')[0];

        if (sta) {
          const bbx = sta.bbox();
          const iconGroup = SVG('#' + 'iconGroup');
          const svgID = `waitingDriverGroupItem-${platformCode}`;
          this.iconGroup?.append('g').attr('id', svgID);
          const waitingDriverGroup = SVG(`#${svgID}`).attr(
            'class',
            'waitingDriverGroupItem',
          );

          const logo_path = SVG()
            .path(waitingDriverIconPath)
            .id(platformCode)
            .fill('#FFFFFF')
            .scale(0.5)
            .translate(bbx.cx - 195, bbx.cy - 253);

          waitingDriverGroup.add(logo_path);

          const waitingCountValue = waitingDriver[platformCode].length || 0;
          if (waitingCountValue > 0) {
            const waitingCountText = SVG()
              .text(String(waitingCountValue))
              .font({
                'font-weight': 'bold',
                size: 7,
                anchor: 'middle',
              })
              .fill('#fff')
              .cx(bbx.cx + 26.5)
              .cy(bbx.cy - 10);

            waitingDriverGroup.add(waitingCountText);
          }

          iconGroup?.add(waitingDriverGroup);
        }
      });

    /** 绘制车库人员icon */
    yardDriver &&
      Object.keys(yardDriver).forEach((yardCode) => {
        /** SVGjs获取对象 */
        const yardGroup = SVG('#' + 'yardGroup');

        if (yardCode === '198') {
          const iconGroup = SVG('#' + 'iconGroup');
          const logo_path = SVG()
            .path(yardDriver198IconPath)
            .id(yardCode)
            .fill('#FFFFFF');
          iconGroup?.add(logo_path);
        } else if (yardCode === '199') {
          const iconGroup = SVG('#' + 'iconGroup');
          const logo_path = SVG()
            .path(yardDriver199IconPath)
            .id(yardCode)
            .fill('#FFFFFF');
          iconGroup?.add(logo_path);
        }
      });

    /** 点击监听 */
    this.listenIconMouseDown();
  }

  // /**
  //  * @function
  //  * @desc 绘制列车警告
  //  * @param group
  //  */
  // drawTrainWarning = (
  //   {
  //     fillColor,
  //     id,
  //   }: {
  //     fillColor: string;
  //     id: string;
  //   },
  //   group?: G,
  // ) => {
  //   // const warningOne = SVG().path(trainWarning.one).fill(fillColor).translate(-294, -120);
  //   // const warningTwo = SVG().path(trainWarning.two).fill('#fff').translate(-294, -120);
  //   // const warningThree = SVG()
  //   //   .path(trainWarning.three)
  //   //   .fill('#fff')
  //   //   .translate(-294, -120);

  //   // if (group) {
  //   //   group.translate(0, -20);
  //   //   group.add(warningOne).add(warningTwo).add(warningThree);
  //   // }
  //   /** 惊叹号❗️ */
  //   const warningFillColor = fillColor || "#FF2E00";
  //   const warningOne="m16.16063,22.29985c-1.27435,0 -2.30652,1.03217 -2.30652,2.30652c0,1.27435 1.03217,2.30652 2.30652,2.30652c1.27435,0 2.30652,-1.03217 2.30652,-2.30652c0,-1.27435 -1.03217,-2.30652 -2.30652,-2.30652l0,0z"
  //   const warningTwo="m16.16063,20.06673c-0.6366,0 -1.15326,-1.07661 -1.15326,-2.40584l-1.15326,-10.82629c0,-1.32923 1.03217,-2.40584 2.30652,-2.40584c1.27435,0 2.30652,1.07661 2.30652,2.40584l-1.15326,10.82629c0,1.32923 -0.51666,2.40584 -1.15326,2.40584l0,0z"
  //   const warningThree = SVG().group().add(SVG().circle().radius(16).fill(warningFillColor).center(16, 16))
  //     .add(SVG().path(warningOne).fill("#FFFFFF"))
  //     .add(SVG().path(warningTwo).fill("#FFFFFF"))
  //     .scale(0.4)
  //     .translate(-40, -30);

  //   group?.add(warningThree);
  // };

  /**
   * @function
   * @desc 绘制列车
   */
  drawTrainsGroup = (trainGroupData: Array<any> = []) => {
    d3.selectAll(`.${trainItemClassName}`).each(function (d, i) {
      const id = d3.select(this).attr('id');

      const item = trainGroupData.find((item) => {
        if (!item?.trainId) {
          console.warn('获取不到trainId,请检查关键数据');
          return false;
        } else {
          return item?.trainId === id;
        }
      });
      //   console.log('获取到trainId', item.trainId, id);
      if (!item) {
        console.log('removed');
        d3.select(this).remove();
      }
    });

    /** 如果没有创建group，那么先创建group */
    if (!this.trainInfoGroup) {
      this.trainInfoGroup = this.metroGroup
        .append('g')
        .attr('id', 'trainGroup');
    }

    /** 获取setting中列车头视图样式 */
    const trainViewType = settingStore.lineSetting.trainNumType!; // Storage.get(storageEnum.LINETRAINICONTYPE);
    /** 获取setting中timeout */
    const trainTimeout = settingStore.lineSetting.timeout!; // Storage.get(storageEnum.TRAINTIMEOUT) || env.defaultTrainTimeout;

    /** 获取setting中的color值 */
    const { trainIconTrainNoColor, trainIconUserNameColor } =
      settingStore.lineSetting;

    const { delayColor, normalColor, stopColor } = settingStore.lineSetting;

    const trainConfig_normalColor = normalColor ? normalColor : '#e2f0d9';
    const trainConfig_delayColor = delayColor ? delayColor : '#f0dad9';
    const trainConfig_stopColor = stopColor ? stopColor : '#f0eed9';

    /** 赋值给一个变量 */
    const trainInfoGroup = this.trainInfoGroup as ID3Selection;

    const codeList = trainGroupData.map(
      (i) => i?.trainOtherInfo?.driver_act_code
    );
    console.log('【codeList】', codeList);
    /** 循环遍历数据，生成列车 */
    trainGroupData.map(async (train) => {
      const {
        timeEstimateTime,
        timeAlready,
        routeEdgeList,
        inStation,
        estimateTime,
        userName,
        trainInfo,
        trainOtherInfo,
        direction,
        trainId,
      } = train;
      // const combineUserName = { ...trainData.userName, ...userName };
      // const combineTrainInfo = { ...trainData.trainInfo, ...trainInfo };

      const { train_num_act, driver_act_code, driver_act, load_factor, train_number } =
        train.trainOtherInfo;

      const { endPlatformCode } = train.relationInfo;
      if (endPlatformCode.endsWith('DW') && direction === 0) {
        console.warn('endPlatform是下行车站但是direction = 0，请检查关键数据');
      }

      /** 绘制车身 */
      const draw_trainGroup = SVG('#trainGroup');
      const train_item = trainInfoGroup.select(`#${trainId}`);

      /** 若还在动画中 */
      const animateIdx = this.animateList.findIndex((item) => {
        return item.trainId === trainId;
      });
      if (animateIdx == -1) {
        /** 本源消散 */
        train_item.remove();
        /** 绘制一个train-item的group */
        const trainItemGroup = SVG()
          .group()
          .attr('id', trainId)
          .attr('class', trainItemClassName)
          .attr(
            'userInfo',
            JSON.stringify({
              userCode: driver_act_code,
              userName: driver_act,
              trainNum: train_num_act,
              trainNumber: train_number,
              loadFactor: load_factor,
            }),
          )
          .attr('style', 'cursor: pointer');

        /** 列车头上半圆内容 */
        const allowedKeys = ['management_level_display', 'train_num_act', 'train_number'];

        // 兜底
        let displayKey = Storage.get(storageEnum.LINETRAINNUMSHOW);

        // 如果配置值是 management_level_display，则使用 driver_act 作为 key
        if (displayKey === 'management_level_display') {
          displayKey = 'driver_act';
        }

        if (!['driver_act', ...allowedKeys].includes(displayKey)) {
          displayKey = 'train_number';
        }

        const useTrainText = train.trainOtherInfo?.[displayKey] ?? '--';

        switch (trainViewType) {
          case 0:
            /** 列车图标 */
            const pathTrainCircle =
              'M 0.0 -14.1 ' +
              'L -12.2 -2.1 ' +
              'A 2.9 2.9 0 0 0 -12.2 2.1 ' +
              'L 0.0 14.1 ' +
              'A 20 20 0 1 0 0.0 -14.1';

            const train_circle = SVG()
              .path(pathTrainCircle)
              .fill('#FFFFFF')
              .id(trainId + '_train')
              .translate(-14, 0);

            // 获取组的边界框
            let bbox = train_circle.bbox();
            const train_border = SVG()
              .circle()
              .fill('none')
              .radius(Math.abs(Math.max(bbox.x, bbox.x2)))
              .stroke({ width: 1, color: '#F0FF0F' })
              .opacity(0)
              .translate(0, 0);

            // 半圆的半径
            const radius = 19.2;
            // 上半圆路径
            const pathDataUpper = [
              'M',
              -radius,
              0,
              'a',
              radius,
              radius,
              '0 0 1',
              2 * radius,
              0,
              'Z',
            ].join(' ');

            // 下半圆路径
            const pathDataLower = [
              'M',
              -radius,
              0,
              'a',
              radius,
              radius,
              '0 0 0',
              2 * radius,
              0,
              'Z',
            ].join(' ');

            const halfCircleUpper = SVG()
              .path(pathDataUpper)
              .fill(trainConfig_normalColor!)
              .stroke({ width: 1, color: '#FFFFFF', linecap: 'square' })
              .translate(0, 0)
              .id(trainId + '_halfCircleUpper');
            /**
             * TODO: 司机分层管理颜色
             */
            const halfCircleLower = SVG()
              .path(pathDataLower)
              .fill('#00FF00')
              .stroke({ width: 1, color: '#FFFFFF', linecap: 'square' })
              .translate(0, 0)
              .id(trainId + '_halfCircleLower');

            const trainCircleGroup = SVG()
              .group()
              .attr('id', trainId + '_circle')
              .add(train_border)
              .add(train_circle);

            /** 列车号 */
            const trainNoText = SVG()
              .text(useTrainText)
              .fill(trainIconTrainNoColor)
              .font({
                'font-weight': 'bold',
                size: 9,
                anchor: 'middle',
              })
              .attr('class', 'train_num')
              .translate(0, -3);

            /** 姓名 */
            const nameText = SVG()
              .text(driver_act)
              .fill(trainIconUserNameColor)
              .font({
                'font-weight': 'bold',
                size: 9,
                anchor: 'middle',
              })
              .attr('class', 'user')
              .translate(0, 10);

            const maxTextWidth = 2 * radius - 7;
            if (trainNoText.bbox().width > maxTextWidth) {
              trainNoText.scale(maxTextWidth / trainNoText.bbox().width, 1);
            }
            if (nameText.bbox().width > maxTextWidth) {
              nameText.scale(maxTextWidth / nameText.bbox().width, 1);
            }

            const trainInfoGroup = SVG()
              .group()
              .attr('id', trainId + '_info')
              .add(halfCircleUpper)
              .add(halfCircleLower)
              .add(nameText)
              .add(trainNoText);

            /** 添加到train 组中 */
            trainItemGroup.add(trainCircleGroup).add(trainInfoGroup);

            if (trainInfo.inTrouble) {
              /**
               * @desc 如果添加列车警告，则需要更具惊叹号再次调整列车的位置
               * 惊叹号❗️  展示ios信息
               * TODO: 等待验证
               */
              const trainTroubleIcon = buildTrainTroubleIcon();
              trainTroubleIcon.on('click', () => {
                /** 展示ios信息 */
                lineStore.setShowTrainIOSInfo({
                  show: true,
                  payload: {
                    userCode: driver_act_code,
                    userName: driver_act,
                    trainNum: train_num_act,
                  },
                });
              });
              trainTroubleIcon.translate(-15, -45);
              trainItemGroup.add(trainTroubleIcon);
              trainInfoGroup.translate(0, -8);
            }
            break;
          case 1:
            /** 列车图标 */
            const trainGroup_1 = SVG()
              .group()
              .scale(1)
              .attr('id', trainId + '_circle');

            //未知，舒适，较拥挤和拥挤

            //未知,舒适,较拥挤,拥挤 ['#CCCCCC', '#99CC00', '#FFCC00', '#FF6666']
            const colorList = ['#CCCCCC', '#1ca902', '#f9df2c', '#ea1e0d'];

            // 加载负载率颜色
            let load_factor_color = colorList[0];
            if (load_factor && load_factor > -1 && load_factor < 4) {
              load_factor_color = colorList[load_factor];
            }

            SVG()
              .path('M.5,8.7h27.6s0-8.2,0-8.2c0,0-19.8,0-23,0C1.5,2.1.7,5.5.5,8.7Z')
              .stroke({ width: 0 })
              .fill('#e2f0d9')
              .id(trainId + '_path3')
              .addTo(trainGroup_1);

            SVG()
              .path('M.5,10.6h27.6s0-1.9,0-1.9H.5c0,.6,0,1.3,0,1.9Z')
              .stroke({ width: 0 })
              .fill(load_factor_color)
              .id(trainId + '_path1')
              .addTo(trainGroup_1);

            SVG()
              .path('M.5,10.6h27.6s0-10.1,0-10.1H5.2C.7,2.5.5,7.1.5,10.6Z')
              .stroke({ color: '#232222', miterlimit: 10, width: 0.2 })
              .fill('none')
              .id(trainId + '_path2')
              .addTo(trainGroup_1);

            // SVG().path("M28.49,9.11c0-.15,0-.3-.01-.46-.07-1.65-.38-3.94-1.47-5.53-1.9-2.78-3.42-2.87-3.42-2.87H.5v10.5h27.95s0-.03.01-.09c.01-.03.01-.07.01-.11,0-.12.01-.3.02-.52,0-.25,0-.56,0-.92ZM28.27,10.55H.7V.45h22.88c.09.01,1.51.21,3.26,2.78,1.06,1.55,1.37,3.79,1.44,5.42.04.88.01,1.58-.01,1.9Z")
            // .stroke({ color: "#3b3838", width: 0.4845 }).fill('#e2f0d9').id(trainId + '_path1').addTo(trainGroup_1);

            // <rect class="cls-2" x=".5" y=".31" width=".72" height="10.34"/>
            SVG()
              .line(28, 0.5, 28, 10.6)
              .stroke({ color: '#232222', miterlimit: 10, width: 0.4 })
              .id(trainId + '_rect1')
              .addTo(trainGroup_1);

            // TODELETE 暂时注释(需求层面，不需要列车帽子)

            // SVG().rect(0.8, 1.1).x(23).y(6.2).fill('#FCCE4C').id(trainId + '_rect2').addTo(trainGroup_1);
            // SVG().rect(0.8, 1.1).x(13.6).y(6.2).fill('#FCCE4C').id(trainId + '_rect3').addTo(trainGroup_1);

            // buildTrainBottomBar({
            //   trainCarriageCount: 8,
            //   capacityList: [2,-1,0,0,1,2],
            //   group: trainGroup_1
            // })

            const train_bbox_height = trainGroup_1.bbox().height;
            const train_bbox_width = trainGroup_1.bbox().width;

            // /** 列车号 */
            // const trainNoText_1 = SVG()
            //   .text(useTrainText)
            //   .fill(trainIconTrainNoColor)
            //   .font({
            //     'font-weight': 'bold',
            //     size: 3,
            //     anchor: 'middle',
            //   })
            //   .attr('class', 'train_num')
            //   .transform({rotate:  (direction === 0 ? 180 : 0)})
            //   .translate(20,0.2);

            /** 当司机名字超过5个字，文字太长的时候缩小字号 */
            let fontSize = 3;
            if (useTrainText.length > 5) {
              fontSize = 2.2;
            }
            /** 姓名 车次号 车号 列车上的文字 */
            const nameText_1 = SVG()
              .text(useTrainText)
              .fill(trainIconUserNameColor)
              .font({
                weight: '500',
                size: fontSize,
                anchor: 'end',
              })
              .attr('class', 'user')
              .transform({ rotate: direction === 0 ? 180 : 0 })
              .translate(13, train_bbox_height / 2 - 1.4);

            // 据最新需求不需要考虑列车号
            // const maxTextWidth_1 = 16;
            // if (trainNoText_1.bbox().width > maxTextWidth_1) {
            //   trainNoText_1.scale(maxTextWidth_1 / trainNoText_1.bbox().width, 1);
            // }

            // 暂时先不要缩放了
            // const maxTextWidth_2 = 10;
            // if (nameText_1.bbox().width > maxTextWidth_2) {
            //   nameText_1.scale(maxTextWidth_2 / nameText_1.bbox().width, 1);
            // }

            const trainInfoGroup_1 = SVG()
              .group()
              .attr('id', trainId + '_info')
              .scale(2)
              .add(nameText_1);
            // .add(trainNoText_1);

            /** 添加到train 组中 */
            trainItemGroup.add(trainGroup_1).add(trainInfoGroup_1);

            if (trainInfo.inTrouble) {
              /**
               * @desc 如果添加列车警告，则需要更具惊叹号再次调整列车的位置
               * 惊叹号❗️  展示ios信息
               * TODO: 等待验证
               */
              const trainTroubleIcon = buildTrainTroubleIcon();
              trainTroubleIcon.on('click', () => {
                /** 展示ios信息 */
                lineStore.setShowTrainIOSInfo({
                  show: true,
                  payload: {
                    userCode: driver_act_code,
                    userName: driver_act,
                    trainNum: train_num_act,
                  },
                });
              });
              trainTroubleIcon.translate(-6.5, -1);
              trainTroubleIcon.scale(0.5);
              trainTroubleIcon.rotate(direction === 0 ? 180 : 0);
              trainItemGroup.add(trainTroubleIcon);
            }
            break;
          default:
            break;
        }

        draw_trainGroup.add(trainItemGroup);
      }

      /** SVGjs获取列车对象 */
      const svgTrainGroup = SVG('#' + trainId);
      const svgTrainCircleGroup = SVG('#' + trainId + '_circle');
      const svgTrainInfoGroup = SVG('#' + trainId + '_info');

      /** 防错！如果找不到列车就不继续了 */
      if (!svgTrainGroup) {
        return;
      }
      /** 获得站内坐标 */
      const InStationXY = this.trainInStationXY(train);

      /** 列车运动 */
      if (inStation) {
        console.log(
          `1、${trainId}站台内部停住`,
          `员工：${userName.text},列车：${trainInfo.text}`
        );
        console.log(`2、${trainId}坐标`, `x${InStationXY.x},y${InStationXY.y}`);

        /** 在站台中了 */

        if (svgTrainGroup) {
          switch (trainViewType) {
            case 0:
              svgTrainGroup.center(InStationXY.x, InStationXY.y);

              /** 严防魂飞魄散 2024-06-17 fix*/
            svgTrainCircleGroup.rotate(
              direction === 0 ? 180 : 0,
              svgTrainCircleGroup.cx(),
              svgTrainCircleGroup.cy(),
              );

              break;
            case 1:
              svgTrainGroup.rotate(
                direction === 0 ? 180 : 0,
                InStationXY.x,
                InStationXY.y +
                  (direction === 0 ? 1 : -1) *
                    (svgTrainGroup.bbox().height / 2 + 3)
              );
              svgTrainGroup.center(
                InStationXY.x,
                InStationXY.y +
                  (direction === 0 ? 1 : -1) *
                    (svgTrainGroup.bbox().height / 2 + 3)
              );
              // 列车放大 列车缩放 应用缩放 (放大 50%)
              svgTrainGroup.scale(D3DrawLine.TRAIN_SCALE_RATIO);

              break;
            default:
              break;
          }

          /** 列车颜色处理 */
          this.setTrainColor(trainId, trainViewType, trainConfig_stopColor);
        }

        /** 结束动画 */
        svgTrainGroup.timeline().finish();

        // 删除动画列表中符合的列车
        this.animateList = this.animateList.filter(
          (item) => !(item.trainId === trainId)
        );
      } else {
        /** 在区间 */
        const { startPlatformCode, endPlatformCode } = train.relationInfo;
        console.log(
          `3、${trainId}起始站----->` + startPlatformCode,
          '目标站----->' + endPlatformCode
        );

        if (startPlatformCode === endPlatformCode) {
          console.warn(`${trainId}Warning 起始站和终点站一样，需要做处理`);
          // return;
          /**直接原地 */
        }

        /** 列车颜色处理 */
        if (timeAlready > timeEstimateTime + trainTimeout * 1000) {
          this.setTrainColor(trainId, trainViewType, trainConfig_delayColor!);
        } else {
          this.setTrainColor(trainId, trainViewType, trainConfig_normalColor!);
        }

        /**log中记录区间移动的路径 */
        const startPlatformInfo = this.circleList.find(
          (circle) => circle.id === startPlatformCode,
        );
        const endPlatformInfo = this.circleList.find(
          (circle) => circle.id === endPlatformCode,
        );
        /**解决null导致的直接白屏问题 */
        const startPlatformName = startPlatformInfo
          ? startPlatformInfo.platformName
          : null;
        const endPlatformName = endPlatformInfo ? endPlatformInfo.platformName : null;
        console.log(
          `4、${trainId}站台区间移动`,
          `员工：${userName.text},列车：${trainInfo.text}`,
          // ,
          //   `出发地：${startPlatformName}，目的地：${endPlatformName}`,
        );

        const platformInfo = this.getPlatformInfo(train);
        if (platformInfo) {
          const { startPlatformX, startPlatformY, endPlatformX, endPlatformY } =
            platformInfo;
          console.log(`5、${trainId}路径routeEdgeList:`, routeEdgeList);

          console.log(`5、${trainId}路径routeEdgeList:`, routeEdgeList);

          /** 新增加逻辑：确定合理的停车点，并裁剪edgeIds */
          const lastEdgeSegment = routeEdgeList[routeEdgeList.length - 1];
          const edgeIds = lastEdgeSegment.split(';');

          let parkingEdgeIndex = -1;
          let parkingPoint = null;

          for (let idx = edgeIds.length - 1; idx >= 0; idx--) {
            const route = this.routeList.find(
              (item) => item.edgeId === edgeIds[idx]
            );
            if (route) {
              const { x1, y1, x2, y2 } = route;
              const midpointX = (Number(x1) + Number(x2)) / 2;
              const midpointY = (Number(y1) + Number(y2)) / 2;

              const distance = Math.sqrt(
                (midpointX - endPlatformX) ** 2 +
                  (midpointY - endPlatformY) ** 2
              );

              if (distance > D3DrawLine.TRAIN_OFFSET_DISTANCE) {
                parkingEdgeIndex = idx;
                parkingPoint = { x: midpointX, y: midpointY };
                break;
              }
            }
          }

          let updatedRouteEdgeList = [...routeEdgeList];
          if (parkingEdgeIndex >= 0) {
            const newEdgeIds = edgeIds.slice(0, parkingEdgeIndex);
            updatedRouteEdgeList[updatedRouteEdgeList.length - 1] =
              newEdgeIds.join(';');
            console.log(`更新后的routeEdgeList为:`, updatedRouteEdgeList);
            console.log(`新的edgeIds为:`, newEdgeIds);
            console.log(`找到的停车点为:`, parkingPoint);
          } else {
            console.error(
              `未找到符合条件的停车点，开头的路径点数小于4，不予绘制`
            );
            /** 结束动画 */
            svgTrainGroup.timeline().finish();
            // 删除动画列表中符合的列车
            this.animateList = this.animateList.filter(
              (item) => !(item.trainId === trainId)
            );
            const train_item = trainInfoGroup.select(`#${trainId}`);
            train_item.remove();
            console.error(`⚠️列车[${trainId}] 严重错误，已移除！`);
            return;
          }

          /** 新增加逻辑结束 */

          /**分段处理!!! */

          let pointsList = new Array();

          for (
            let eListIdx = 0;
            eListIdx < updatedRouteEdgeList.length;
            eListIdx++
          ) {
            const edgeIds = updatedRouteEdgeList[eListIdx].split(';');
            let points = new Array();
            /** 这里是起点位置 */
            if (eListIdx === 0) {
              /**添加起点站台 */

              // var startX = startPlatformX;
              //  /** 此处进行偏移 */
              //  if (direction === 0) {
              //   /**上行+ TRAIN_OFFSET_DISTANCE */
              //   startX = startPlatformX + D3DrawLine.TRAIN_OFFSET_DISTANCE;
              // } else {
              //   /**下行- TRAIN_OFFSET_DISTANCE */
              //   startX = startPlatformX - D3DrawLine.TRAIN_OFFSET_DISTANCE;
              // // }

              // points.push(departurePoint.x.toString(), departurePoint.y.toString());

              points.push(startPlatformX.toString(), startPlatformY.toString());
            } else {
              /**添加线段起点 */
              const route = this.routeList?.find(
                (item) => item.edgeId === edgeIds[0]
              );
              if (!route) {
                debugger;
                console.error(
                  `⚠️列车[${trainId}]严重错误，未找到edgeId=${edgeIds[0]}对应的路段`
                );
                /** 结束动画 */
                svgTrainGroup.timeline().finish();
                // 删除动画列表中符合的列车
                this.animateList = this.animateList.filter(
                  (item) => !(item.trainId === trainId)
                );
                const train_item = trainInfoGroup.select(`#${trainId}`);
                train_item.remove();
                console.error(`⚠️列车[${trainId}] 严重错误，已移除！`);
                return;
              }
              const { x1, y1, x2, y2 } = route;
              console.log(
                `6、${trainId}route:x1:${x1},y1:${y1},x2:${x2},y2:${y2}`
              );

              /**存在多段路情况 */
              if (direction === 0) {
                /**此时起点上行取头 */
                points.push(x1, y1);
              } else {
                /**此时起点下行取尾 */
                points.push(x2, y2);
              }
            }

            if (edgeIds.length > 0) {
              /**多个路径情况 */
              for (let idx = 0; idx < edgeIds.length; idx++) {
                /**添加终点站台 */
                if (
                  idx === edgeIds.length - 1 &&
                  eListIdx === routeEdgeList.length - 1
                ) {
                  /**若最后一端,不加线段坐标 */
                  /**单个路径|多个路径情况 */

                  /** 最新的逻辑体系下 这里不用区分上下行 只需要把 parkingPoint 作为路径的终点 */

                  const validatedPoint = this.getValidatedPushPoint(
                    points,
                    parkingPoint?.x,
                    parkingPoint?.y,
                    direction,
                    `edgeId=${edgeIds[0]}`
                  );

                  if (validatedPoint) {
                    points.push(
                      validatedPoint[0].toString(),
                      validatedPoint[1].toString()
                    );
                  }
                } else {
                  /**非最后一段，正常处理!!! */
                  try {
                    const { x1, y1, x2, y2 } = this.routeList.find(
                      (item) => item.edgeId === edgeIds[idx]
                    );

                    if (direction === 0) {
                      /**上行取尾 */

                      const validatedPoint = this.getValidatedPushPoint(
                        points,
                        x2,
                        y2,
                        direction,
                        `edgeId=${edgeIds[0]}`
                      );
                      if (validatedPoint) {
                        points.push(
                          validatedPoint[0].toString(),
                          validatedPoint[1].toString()
                        );
                      }
                    } else {
                      /**下行取头 */
                      const validatedPoint = this.getValidatedPushPoint(
                        points,
                        x1,
                        y1,
                        direction,
                        `edgeId=${edgeIds[0]}`
                      );
                      if (validatedPoint) {
                        points.push(
                          validatedPoint[0].toString(),
                          validatedPoint[1].toString()
                        );
                      }
                    }
                  } catch (error) {
                    console.error(
                      'TODO: this.routeList中没有找到对应的edgeIds：',
                      edgeIds[idx],
                    );
                  }
                }

                // }
              }
            }

            if (points.length >= 4) {
              const cleanedPoints = [];
              let i = 0;

              while (i < points.length) {
                const x = points[i];
                const y = points[i + 1];

                // 检查后面是否还有连续相同的 (x, y)
                let j = i + 2;
                while (
                  j < points.length &&
                  points[j] === x &&
                  points[j + 1] === y
                ) {
                  j += 2;
                }

                // 不管重复几次，只保留一组
                cleanedPoints.push(x, y);

                i = j;
              }

              if (cleanedPoints.length >= 4) {
                pointsList.push(cleanedPoints);
              } else {
                console.error(
                  `以edgeId=${edgeIds[0]}开头的路径点数小于4（去重后），不予绘制`
                );
                /** 结束动画 */
                svgTrainGroup.timeline().finish();
                // 删除动画列表中符合的列车
                this.animateList = this.animateList.filter(
                  (item) => !(item.trainId === trainId)
                );
                const train_item = trainInfoGroup.select(`#${trainId}`);
                train_item.remove();
                console.error(`⚠️列车[${trainId}] 严重错误，已移除！`);
                return;
              }
            } else {
              console.error(
                `以edgeId=${edgeIds[0]}开头的路径点数小于4，不予绘制`
              );
              /** 结束动画 */
              svgTrainGroup.timeline().finish();
              // 删除动画列表中符合的列车
              this.animateList = this.animateList.filter(
                (item) => !(item.trainId === trainId)
              );
              const train_item = trainInfoGroup.select(`#${trainId}`);
              train_item.remove();
              console.error(`⚠️列车[${trainId}] 严重错误，已移除！`);

              return;
            }
          }

          console.log(`7、${trainId}运行路径基点points:`, pointsList);

          const trainRunner: any = this.animateList.find((item: any) => {
            return (
              item.trainId === trainId &&
              item.startPlatformCode === startPlatformCode &&
              item.endPlatformCode === endPlatformCode
            );
          });

          /**绘制动画 */
          if (trainRunner) {
            /**trainId in this.animateList */
            console.log(
              `${trainId}起始站->` + startPlatformCode,
              '目标站->' + endPlatformCode,
              '动画已经存在，不再重复启动'
            );

            if (Number(timeAlready) > 0) {
              const time =
                timeAlready > timeEstimateTime ? timeEstimateTime : timeAlready;
              trainRunner.svgRunner?.time(time);
            }

            const isDone = trainRunner?.svgRunner?.done;
            if (isDone) {
              console.log(`${trainId}动画已结束`);
              /**删除动画列表中符合的列车 */
              this.animateList = this.animateList.filter(
                (item) => item.trainId != trainId
              );
              console.log('现存动画列表:', this.animateList);
            }
          } else {
            /**车到起点 */
            if (svgTrainGroup) {
              switch (trainViewType) {
                case 0:
                  /** circle中心并非train中心，不能让circle走丢了 2024-06-17 fix*/
                  svgTrainGroup.center(startPlatformX, startPlatformY);
                  break;
                case 1:
                  svgTrainGroup.center(
                    startPlatformX,
                    startPlatformY +
                      (direction === 0 ? 1 : -1) *
                        (svgTrainGroup.bbox().height / 2 + 3)
                  );
                  // 列车放大 列车缩放 应用缩放 (放大 50%)
                  svgTrainGroup.scale(D3DrawLine.TRAIN_SCALE_RATIO);
                  break;
                default:
                  break;
              }
            }

            /**生成路径 */
            let pathstr = '';
            pointsList.forEach((points, index) => {
              const path =
                'M' +
                points.slice(0, 2).join(',') +
                'L' +
                points.slice(2).join(',');
              pathstr += path;
            });

            console.log(`8、${trainId}生成路径`, pathstr);

            /** 编排动画 */
            const pathProperties = new svgPathProperties(pathstr);
            /**开始运动 */
            const svgRunner = svgTrainGroup
              .animate({
                duration: timeEstimateTime,
                delay: 0,
                when: 'now',
                swing: false,
                times: 1,
                wait: 0,
              })
              .ease('-')
              .during(function (pos: any, morph: any, eased: any) {
                const lengthAtPos = pos * pathProperties.getTotalLength();
                let point = pathProperties.getPointAtLength(lengthAtPos);
                const tangent = pathProperties.getTangentAtLength(lengthAtPos);
                let angle: number = Math.atan2(tangent.y, tangent.x) * (180 / Math.PI);

                const angles = [0, 45, 90, 135, 180, 225, 270, 315];

                for (let a of angles) {
                  if (Math.abs(Math.abs(angle) - a) <= 15) {
                    angle = angle > 0 ? a : -a;
                  }
                }
                if (svgTrainGroup) {
                  switch (trainViewType) {
                    case 0:
                      svgTrainInfoGroup.center(point.x, point.y);
                      svgTrainCircleGroup.center(point.x, point.y);
                    svgTrainCircleGroup.transform({ rotate: 180 + angle });
                      break;
                    case 1:
                      svgTrainGroup.center(
                        point.x,
                        point.y +
                          (direction === 0 ? 1 : -1) *
                            (svgTrainGroup.bbox().height / 2 + 3)
                      );
                      svgTrainGroup.transform({ rotate: 180 + angle });
                      // 列车放大 列车缩放 应用缩放 (放大 50%)
                      svgTrainGroup.scale(D3DrawLine.TRAIN_SCALE_RATIO);
                      break;
                    default:
                      break;
                  }
                }
              });

            // const timeline = new Timeline();
            // timeline.schedule(svgRunner,0,'now');
            // timeline.play();
            if (Number(timeAlready) > 0) {
              const time =
                timeAlready > timeEstimateTime ? timeEstimateTime : timeAlready;
              svgTrainGroup.timeline().play();
              svgRunner.time(time);
            }

            if (timeAlready <= timeEstimateTime) {
              /**记录到已开始动画列表中 */
              this.animateList.push({
                trainId: trainId,
                startPlatformCode: startPlatformCode,
                endPlatformCode: endPlatformCode,
                svgRunner: svgRunner,
              });
            }
          }
          console.log(
            `10、${trainId} 已运行 ${timeAlready}ms, 总时间 ${timeEstimateTime}ms`
          );
        } //end of:'if(platformInfo)'
      }

      /** 列车点击监听 */
      SVG('#' + trainId + '_circle').on('click', this.listenTrainMouseDown);
      SVG('#' + trainId + '_info').on('click', this.listenTrainMouseDown);
    });

    /**
     * TODO: 执行绘制车站喇叭，等待验证，暂时注释
     */
    this.drawStationEarlyWarn();
  };

  /**
   * @function
   * @desc 绘制车站喇叭icon
   */
  drawStationEarlyWarn = () => {
    /** 移除喇叭组 */
    d3.select(`#earlyWarnGroup`).remove();
    /** 重新添加 */
    this.metroGroup.append('g').attr('id', 'earlyWarnGroup');

    const earlyWarnGroup = SVG('#earlyWarnGroup');
    this.circleList.forEach((station) => {
      const earlyWarnIconInfo = buildEarlyWarnIcon({
        earlyWarnList: lineStore.earlyWarnList,
        station,
      });

      if (earlyWarnIconInfo) {
        earlyWarnIconInfo.speakerIcon.translate(-15, -15);
        earlyWarnIconInfo.speakerIcon.on('click', () => {
          lineStore.setShowEarlyWarnInfo({
            show: true,
            payload: earlyWarnIconInfo.contents,
          });
        });

        earlyWarnGroup.add(earlyWarnIconInfo.speakerIcon);
      }
    });
  };

  /**
   * @function
   * @desc 获取站台坐标信息
   * @param train
   * @returns
   */
  getPlatformInfo = (train: any) => {
    const { relationInfo, direction, trainOtherInfo } = train;
    /** 起始站台 终点站台 */
    const { startPlatformCode, endPlatformCode } = relationInfo;
    const startPlatformInfo = this.circleList.find(
      (circle) => circle.id === startPlatformCode
    );
    const endPlatformInfo = this.circleList.find(
      (circle) => circle.id === endPlatformCode
    );
    /** 起始/终点的x/y坐标 */
    let startPlatformX, startPlatformY, endPlatformX, endPlatformY;

    try {
      startPlatformX = Number(startPlatformInfo.cx);
      startPlatformY = Number(startPlatformInfo.cy);
      endPlatformX = Number(endPlatformInfo.cx);
      endPlatformY = Number(endPlatformInfo.cy);

      return {
        startPlatformX,
        startPlatformY,
        endPlatformX,
        endPlatformY,
      };
    } catch (error) {
      console.error(`${train.trainId}错误信息:可能startPlatformCode或者endPlatformCode没有找到对应的PlatformInfo
          startPlatformInfo: ${startPlatformInfo}
          endPlatformInfo: ${endPlatformInfo}
          startPlatformCode: ${startPlatformCode}
          endPlatformCode: ${endPlatformCode}
          destination: ${trainOtherInfo.destination}
          recent_point ${trainOtherInfo.recent_point}
        `);

      return null;
    }
  };

  /**
   * @function
   * @desc 获取列车在站台内的坐标信息
   * @param train
   * @returns
   */
  trainInStationXY = (train: any) => {
    const platformInfo = this.getPlatformInfo(train);

    if (!platformInfo) {
      /** TODO: 没有对应的坐标，需要给予特别的值 */
      console.warn(`${train.trainId}没有对应的坐标,调整为x: 0,y: 0`);
      return {
        x: -1000,
        y: -1000,
      };
    }

    const { startPlatformX, startPlatformY, endPlatformX, endPlatformY } =
      platformInfo;
    // const { direction } = train;

    return {
      x: Number(startPlatformX),
      y: Number(startPlatformY),
    };
  };

  /**
   * @function
   * @desc 获取列车在站台内的 platformCode
   * @param train
   * @returns
   */
  getTrainInStationPlatformCode = (train: any) => {
    const platformInfo = this.getPlatformInfo(train);

    const { relationInfo, direction, trainOtherInfo } = train;
    /** 起始站台 终点站台 */
    const { startPlatformCode, endPlatformCode } = relationInfo;

    return startPlatformCode;
  };

  /**
   * @function
   * @desc 构建人员信息坐标
   * @param trainX
   * @param trainY
   */
  // buildPersonInfoCoordinates = (trainX: number, trainY: number) => {
  //   /** 默认向右，超过1260往左 */
  //   const maxRangeX = document.body.clientWidth;
  //   /** 默认往下，Y轴最大不能超过638 */
  //   const maxRangeY = document.body.clientHeight;
  //   /** 背景图宽度 */
  //   const bGWidth = 470;
  //   const bGHeight = 220;
  //   /** 背景图所在的X坐标 */
  //   const bGX = trainX + bGWidth + 10 > maxRangeX ? trainX  - 10 : trainX + 10; //520;
  //   /** 背景图所在的Y坐标 */
  //   const bGY = trainY + bGHeight + 10 > maxRangeY ? trainY - bGHeight - 10 : trainY + 10; //300;
  //   /** 用户头像的距离 */
  //   const userPhotoDustance = 370;
  //   /** 左右文案的间距 */
  //   const leftRightDistance = 150;
  //   /** 左右文案距离顶部的距离 */
  //   const leftRightTop = 30;

  //   return {
  //     backgroundCoordinates: {
  //       x: bGX,
  //       y: bGY,
  //       width: bGWidth,
  //       height: bGHeight,
  //     },
  //     userPhotoCoordinates: {
  //       x: bGX + userPhotoDustance,
  //       y: bGY + 30,
  //       width: 90,
  //       height: 90,
  //     },
  //     userNameCoordinates: {
  //       x: bGX + 40 + 60,
  //       y: bGY + 40,
  //     },
  //     leftCoordinates: {
  //       distanceY: 30,
  //       labelCd: {
  //         x: bGX + 40 + 70,
  //         y: bGY + leftRightTop + 40,
  //       },
  //       valueCd: {
  //         x: bGX + 105 - 18 + 20,
  //         y: bGY + leftRightTop + 40,
  //       },
  //     },
  //     rightCoordinates: {
  //       distanceY: 30,
  //       labelCd: {
  //         x: bGX + leftRightDistance + 30 + 105,
  //         y: bGY + leftRightTop + 40,
  //       },
  //       valueCd: {
  //         x: bGX + leftRightDistance + 132,
  //         y: bGY + leftRightTop + 40,
  //       },
  //     },
  //   };
  // };

  /**
   * @function
   * @desc 绘制弹窗信息
   * @param personInfo  人员的信息
   */
  // drawPersonInfoGroup = (personInfo: any, additionInfo: any) => {
  //   /** 列车的坐标 */
  //   const {
  //     trainCoordinates: { trainX, trainY },
  //   } = additionInfo;
  //   const {
  //     backgroundCoordinates,
  //     userPhotoCoordinates,
  //     userNameCoordinates,
  //     leftCoordinates,
  //     rightCoordinates,
  //   } = this.buildPersonInfoCoordinates(Number(trainX), Number(trainY));
  //   /** 弹窗组的Id */
  //   const {
  //     userCode,
  //     userName,
  //     trainNum,
  //     status,
  //     dept,
  //     trainCode,
  //     carriageCode,
  //     workingTimeByDay,
  //     workingTimeByWeek,
  //     serviceLength,
  //     mileageByDay,
  //     mileageByMonth,
  //     mileageInAll,
  //     skillLevel = 5, //技能等级 0=上岗证,1=初级,2=中级,3=高级,4=技师   5默认值
  //     phoneNumber = '', //联系方式
  //     managementLevel = 3, //分层管理 0=绿牌司机,1=黄牌司机,2=红牌司机   3默认值
  //     starRating = 4, //星级评定 -1=不合格,0=不参评,1=1星,2=2星,3=3星   4默认值
  //     accumulatedSafetyMiles = 0, //累计安全里程
  //   } = personInfo;
  //   /** 清空一遍内容 */
  //   d3.select(`#${personGroupId}`).remove();
  //   /** 生成组 */
  //   this.personInfoGroup = this.metroGroup
  //     .append('g')
  //     .attr('id', personGroupId)
  //     .attr('visibility', 'show');

  //   /** 设置背景图 */
  //   this.personInfoGroup
  //     .append('svg:image')
  //     .attr('x', backgroundCoordinates.x)
  //     .attr('y', backgroundCoordinates.y)
  //     .attr('xlink:href', SvgPersonInfoBg)
  //     /** 设置svg image 铺满长宽 */
  //     .attr('preserveAspectRatio', 'none')
  //     .attr('width', backgroundCoordinates.width)
  //     .attr('height', backgroundCoordinates.height + 15)
  //     .attr('style', 'background-size: cover');

  //   /** 设置用户头像 */
  //   this.personInfoGroup
  //     .append('svg:image')
  //     .attr('x', userPhotoCoordinates.x)
  //     .attr('y', userPhotoCoordinates.y)
  //     /** 设置svg image 铺满长宽 */
  //     .attr('preserveAspectRatio', 'none')
  //     .attr('xlink:href', SvgPersonInfoTrain)
  //     .attr('width', userPhotoCoordinates.width)
  //     .attr('height', userPhotoCoordinates.height);

  //   /** 设置姓名 */
  //   this.personInfoGroup
  //     .append('text')
  //     .text(userName)
  //     .attr('font-size', '22px')
  //     .attr('font-weight', '600')
  //     .attr('text-anchor', 'end')
  //     .attr('x', userNameCoordinates.x)
  //     .attr('y', userNameCoordinates.y)
  //     .style('fill', '#fdfa3d');

  //   /** 设置工号 */
  //   this.personInfoGroup
  //     .append('text')
  //     .text(userCode)
  //     .attr('font-size', '20px')
  //     // .attr('font-weight', '600')
  //     .attr('x', leftCoordinates.valueCd.x)
  //     .attr('y', userNameCoordinates.y + 2)
  //     .style('fill', '#FFFFFF');

  //   /** 司机状态*/
  //   const user_status_display = [
  //     { name: ' ', fill: '#FFFFFF' },
  //     { name: '正在值乘', fill: '#86f05a' },
  //     { name: '车内待命', fill: '#66CCCC' },
  //     { name: '车站待命', fill: '#FF9900' },
  //     { name: '其他', fill: '#99CC99' },
  //   ];

  //   /** 技能等级： */
  //   const skill_level_display = [
  //     { name: '上岗证', fill: '#FFFFFF' },
  //     { name: '初级', fill: '#FFFFFF' },
  //     { name: '中级', fill: '#FFFFFF' },
  //     { name: '高级', fill: '#FFFFFF' },
  //     { name: '技师', fill: '#FFFFFF' },
  //     { name: ' ', fill: '#FFFFFF' },
  //   ];

  //   /** 星级评定 */
  //   const star_rating_display = [
  //     { name: '不合格', fill: '#FFFFFF' },
  //     { name: '不参评', fill: '#FFFFFF' },
  //     { name: '1星', fill: '#FFFFFF' },
  //     { name: '2星', fill: '#FFFFFF' },
  //     { name: '3星', fill: '#FFFFFF' },
  //     { name: ' ', fill: '#FFFFFF' },
  //   ];

  //   /** 分层管理 */
  //   const management_level_display = [
  //     { name: '绿牌司机', fill: '#86f05a' },
  //     { name: '黄牌司机', fill: '#FF9900' },
  //     { name: '红牌司机', fill: '#FF0033' },
  //     { name: ' ', fill: '#FFFFFF' },
  //   ];

  //   /** 设置label / 设置值 */
  //   const textValueLine: any = {
  //     left: [
  //       {
  //         id: 'personInfo-trainNo',
  //         value: user_status_display[status]?.name,
  //         name: '状态：',
  //         fill: user_status_display[status]?.fill,
  //       },
  //       {
  //         id: 'personInfo-trainCode',
  //         value: trainCode,
  //         name: '车号：',
  //         fill: '#86f05a',
  //       },
  //       {
  //         id: 'personInfo-trainNum',
  //         value: trainNum,
  //         name: '车次号：',
  //         fill: '#86f05a',
  //       },
  //       {
  //         id: 'personInfo-starRating',
  //         value: star_rating_display[starRating + 1]?.name,
  //         name: '星级评定：',
  //       },
  //       {
  //         id: 'personInfo-skillLevel',
  //         value: skill_level_display[skillLevel]?.name,
  //         name: '技能等级：',
  //       },
  //       {
  //         id: 'personInfo-phoneNumber',
  //         value: phoneNumber,
  //         name: '联系方式：',
  //       },
  //     ],
  //     right: [
  //       { id: 'personInfo-dept', value: dept, name: '班组：' },
  //       {
  //         id: 'personInfo-serviceLength',
  //         value: serviceLength,
  //         name: '岗位工龄：',
  //       },
  //       {
  //         id: 'personInfo-mileageByMonth',
  //         value: (mileageByMonth / 1000).toFixed(0) + ' km',
  //         name: '本月里程：',
  //       },
  //       {
  //         id: 'personInfo-accumulatedSafetyMiles',
  //         value: (accumulatedSafetyMiles / 1000).toFixed(0) + ' km',
  //         name: '累计安全里程：',
  //       },
  //       {
  //         id: 'personInfo-managementLevel',
  //         value: management_level_display[managementLevel]?.name,
  //         name: '司机分层管理：',
  //         fill: management_level_display[managementLevel]?.fill,
  //       },
  //     ],
  //   };

  //   Object.keys(textValueLine).forEach((key) => {
  //     /** 获取匹配的坐标 */
  //     const innerCoordinates = key === 'left' ? leftCoordinates : rightCoordinates;
  //     const itemGroup = this.personInfoGroup
  //       ?.append('g')
  //       .attr('id', key)
  //       .attr('class', `personInfo-${key}-list`);

  //     textValueLine[key].forEach((item: any, index: number) => {
  //       const { name, value, fill } = item;

  //       /** label */
  //       itemGroup
  //         ?.append('text')
  //         .text(name)
  //         .attr('font-size', '15px')
  //         .attr('text-anchor', 'end')
  //         .style('fill', '#FFFFFF')
  //         .attr('x', innerCoordinates.labelCd.x)
  //         .attr('y', innerCoordinates.labelCd.y + index * innerCoordinates.distanceY);
  //       /** value */
  //       itemGroup
  //         ?.append('text')
  //         .text(value)
  //         .attr('font-size', '15px')
  //         .style('fill', fill || '#FFFFFF')
  //         .attr('x', innerCoordinates.valueCd.x)
  //         .attr('y', innerCoordinates.valueCd.y + index * innerCoordinates.distanceY);
  //     });
  //   });
  // };

  /**
   * @function
   * @desc 构建车站信息坐标
   * @param x
   * @param y
   */
  // buildStatioInfoCoordinates(x: number, y: number, length: number) {
  //   /** 默认向右，超过1260往左 */
  //   const maxRangeX = document.body.clientWidth;
  //   /** 默认往下，Y轴最大不能超过638 */
  //   const maxRangeY = document.body.clientHeight;
  //   /** 左右文案的间距 */
  //   const leftRightDistance = 150;
  //   /** 左侧距离 */
  //   const marginLeft = 100;
  //   /** 顶部距离 */
  //   const marginTop = 40;
  //   /** 背景图宽度 */
  //   const bGWidth = 350;
  //   const bGHeight = length * marginTop + 20;
  //   /** 背景图所在的X坐标 */
  //   const bGX = x + bGWidth + 50 > maxRangeX ? x - bGWidth - 50 : x + 50; //520;
  //   /** 背景图所在的Y坐标 */
  //   const bGY = y + bGHeight + 50 > maxRangeY ? y - bGHeight - 50 : y + 50; //300;

  //   return {
  //     backgroundCoordinates: {
  //       x: bGX,
  //       y: bGY,
  //       width: bGWidth,
  //       height: bGHeight,
  //     },
  //     table: {
  //       labelCd: {
  //         x: bGX + marginLeft,
  //         y: bGY + marginTop,
  //       },
  //       XDistance: 100,
  //       valueCd: {
  //         x: bGX + marginLeft + leftRightDistance,
  //         y: bGY + marginTop,
  //       },
  //       YDistance: 30,
  //     },
  //   };
  // }

  /**
   * @function
   * @desc 车库鼠标移入事件
   */
  listenYardMouseDown = () => {
    this.yardGroup!.on('mouseover', (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const id = target.id;
      this.eventEmit.publish(EventEmitEnum.MOUSEMOVEYARDSTATION, {
        action: EventEmitEnum.MOUSEMOVEYARDSTATION,
        payload: id,
      });
    });
  };

  /**
   * @function
   * @desc 车站鼠标移入事件
   */
  listenStationMouseDown = () => {
    this.stationsGroup!.on('mouseover', (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const id = target.parentElement?.id;
      this.eventEmit.publish(EventEmitEnum.MOUSEMOVELINESTATION, {
        action: EventEmitEnum.MOUSEMOVELINESTATION,
        payload: id,
      });
    });
  };

  /**
   * @function
   * @desc 小人图标鼠标移入事件
   */
  listenIconMouseDown = () => {
    this.iconGroup!.on('mouseover', (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const id = target.id;
      this.eventEmit.publish(EventEmitEnum.MOUSEMOVELINESTATION, {
        action: EventEmitEnum.MOUSEMOVELINESTATION,
        payload: id,
      });
    });
  };

  /**
   * @function
   * @desc 更新路线
   * @param lineCode
   */
  updateLineCode(lineCode: string) {
    this.lineCode = lineCode;
  }

  /**
   * @function
   * @desc 列车点击事件监听
   * 定义符合 EventListener 接口的函数
   * @param trainGroup
   */
  listenTrainMouseDown: EventListener = (event: Event): void => {
    const target = event.target as HTMLElement;
    const trainList = d3.selectAll(`.${trainItemClassName}`);
    const isInRangeTarget: any = trainList.nodes().find((trainNode) => {
      const trainDom = trainNode as HTMLElement;
      return trainDom.contains(target);
    });

    if (!target && isInRangeTarget) {
      return;
    }

    const userInfo = isInRangeTarget.getAttribute('userInfo') || '';
    // const circleDom = isInRangeTarget.childNodes[0];
    // const xVal = circleDom?.getAttribute('cx') || event.offsetX;
    // const yVal = circleDom?.getAttribute('cy') || event.offsetY;

    const { userCode, userName, trainNum, trainNumber, loadFactor } =
      JSON.parse(userInfo);

    /**
     * TODO: 临时措施,若无正确司机用户名，不请求接口
     */
    if (userCode.endsWith('d')) {
      console.warn('userCode' + userCode + '疑似有误');
      return;
    }

    /** 全局展示司机信息 */
    lineStore.setShowTrainDriverInfo({
      show: true,
      payload: {
        userCode,
        userName,
        trainNum,
        trainNumber,
        loadFactor,
      },
    });
    /**
     * TODO: 调用接口获取信息数据
     */
    // const lineCode = this.lineCode;
    // const loadUserInfo = async function (user: String) {
    //   return await new Promise(async (resolve, reject) => {
    //     const data = api.loadUserInfo({
    //       data: {
    //         line: lineCode,
    //         userName: user,
    //       },
    //     });

    //     resolve(data);
    //   });
    // };

    // loadUserInfo(userCode).then((res: any) => {
    //   const {
    //     status,
    //     dept,
    //     trainCode,
    //     carriageCode,
    //     workingTimeByDay,
    //     workingTimeByWeek,
    //     serviceLength,
    //     mileageByDay,
    //     mileageByMonth,
    //     mileageInAll,
    //     skillLevel,
    //     phoneNumber,
    //     managementLevel,
    //     starRating,
    //     accumulatedSafetyMiles,
    //   } = res?.data || {};

    //   this.drawPersonInfoGroup(
    //     {
    //       userCode,
    //       userName,
    //       trainNum,
    //       status,
    //       dept,
    //       trainCode,
    //       carriageCode,
    //       workingTimeByDay,
    //       workingTimeByWeek,
    //       serviceLength,
    //       mileageByDay,
    //       mileageByMonth,
    //       mileageInAll,
    //       skillLevel, //技能等级 0=上岗证,1=初级,2=中级,3=高级,4=技师
    //       phoneNumber, //联系方式
    //       managementLevel, //分层管理 0=绿牌司机,1=黄牌司机,2=红牌司机
    //       starRating, //星级评定 -1=不合格,0=不参评,1=1星,2=2星,3=3星
    //       accumulatedSafetyMiles, //累计安全里程
    //     },
    //     {
    //       trainCoordinates: {
    //         trainX: xVal,
    //         trainY: yVal,
    //       },
    //     },
    //   );
    // });
    // });
  };

  /**
   * @function
   * @desc 添加全局监听
   */
  listenTotalSvgClick = () => {
    document.addEventListener('click', (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const trainList = d3.selectAll(`.${trainItemClassName}`);
      const isInRangeTarget: any = trainList.nodes().find((trainNode) => {
        const trainDom = trainNode as HTMLElement;
        return trainDom.contains(target);
      });

      if (!isInRangeTarget) {
        // this.hiddenPersonInfo();
      }
    });
  };

  /**
   * @function
   * @desc 定位车站
   * @param plateFormInfo
   */
  locatePlateForm = (plateFormInfo: any) => {
    const { cx, cy } = plateFormInfo;
    console.log(cx, cy, 'plateFormInfo')

    /** 放大比例 */
    const scale = 3;
    /** 距离X轴左侧位置 */
    const locateDir = cx - 300;
    /** 距离Y轴下面位置 */
    const offsetY = getYCoordinate(cy);
    this.zoomEvent!.transition()
      .duration(250)
      .call(
        this.zoom!.transform,
        d3.zoomIdentity.translate((0 - locateDir) * scale, offsetY).scale(scale)
      );
  };

  /**
   * @function
   * @desc 定位列车位置
   * @param train
   */
  locateTrain = (train: any) => {
    /** 放大比例 */
    const scale = 3;
    /** 列车当前坐标从SVG获取 */
    if (!train) {
      return;
    }
    // const { trainId } = train;
    const train_svg = SVG('#' + train.trainId);
    if (!train_svg) {
      return;
    }
    const cx = train_svg.cx();
    const cy = train_svg.cy();

    /** 距离X轴左侧位置 */
    const locateDir = cx - 300;
    /** 距离Y轴下面位置 */
    const offsetY = getYCoordinate(cy);

    this.zoomEvent!.transition()
      .duration(250)
      .call(
        this.zoom!.transform,
        d3.zoomIdentity.translate((0 - locateDir) * scale, offsetY).scale(scale)
      );
  };

  /**
   * @function
   * @desc 隐藏工作人员信息
   */
  // hiddenPersonInfo = () => {
  //   d3.select(`#${personGroupId}`).attr('visibility', 'hidden');
  // };

  /**
   * @function
   * @desc 展示工作人员信息
   * @param personInfo
   */
  // showPersonInfo = (personInfo: any) => {
  //   const personGroup = d3.select('#personInfo');
  //   const { stationInfo } = personInfo;
  //   const { x, y, linePoint } = stationInfo;

  //   /** 设置展示的内容信息 */
  //   personGroup.select('');

  //   /** 绘制连线 */
  //   personGroup
  //     .append('path')
  //     .attr('id', 'lineLink')
  //     .attr('stroke', '#fff')
  //     .attr('fill', 'none')
  //     .attr('stroke-width', 1.5)
  //     .attr('d', 'M' + (x + 25) + ',' + (y + 25) + linePoint);

  //   personGroup.attr('visibility', 'show');
  // };
}
