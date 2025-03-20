import React, { FC, useEffect, useState } from 'react';
import {
  Button,
  Form,
  Input,
  Divider,
  Checkbox,
  Drawer,
  Tabs,
  Table,
  Menu,
  Modal,
  Switch,
  InputNumber,
  message,
  Popover,
  Radio,
} from 'antd';
import type { RadioChangeEvent } from 'antd';
import { api, lineApi } from '@/api';
import { storageEnum, storageEnumDefaultValue } from '@/service/enum/storageEnum';
import { Storage } from '@/utils/storage';
import { getInitFormValue, buildLineThemeStyle } from './config';
import type { IFormValue } from './config';
import { SketchPicker } from 'react-color';
import { DownOutlined } from '@ant-design/icons';
import appStore from '@/store/appStore';
import settingStore from '@/store/settingStore';
import { omit, pick } from 'lodash';
import './index.scss';

interface IProps {
  onComplete: Function;
  onCancel: Function;
  [key: string]: any;
}

const layout = {
  labelCol: { span: 8 },
  wrapperCol: { span: 16 },
};

const tailLayout = {
  wrapperCol: { offset: 8, span: 16 },
};

const LineSetting: FC<IProps> = (props) => {
  const [form] = Form.useForm();
  /** 表单数据 */
  const [formValue, setFormValue] = useState<IFormValue>(getInitFormValue());
  /** 配置颜色 */
  // const [colorList, setColorList] = useState<ITrainColorList>(Storage.get(storageEnum.LINESVGCOLOR) || {
  //   ...defaultTrainColorList
  // });

  /**
   * @function
   * @desc 处理取消
   */
  const handleCancel = () => {
    props.onCancel();
  };

  const handleFormChange = (event: any, field: 'isPosition' | 'timeout') => {
    Object.assign(formValue, {
      [field]: event,
    });
    setFormValue({ ...formValue });
  };

  /**
   * @function
   * @desc 表单完成并提价
   * @param values 
   */
  const onFinish = async (values: any) => {
    // const { isPosition, timeout, trainNumShow, trainNumType, earlywarn } = values;
    console.log(values);
    /** 更新列车的超时时间 */
    // if (typeof timeout != 'undefined') {
    //   api.saveLineSetting({
    //     data: {
    //       timeOut: timeout,
    //     },
    //   }).then((res) => {
    //     Storage.set(storageEnum.TRAINTIMEOUT, timeout);
    //   });
    // }

    // if (earlywarn) {
    //   api.saveLineSetting({
    //     data: {
    //       earlywarn: earlywarn,
    //     },
    //   }).then((res) => {
    //     Storage.set(storageEnum.OPENEARLYWARN, earlywarn);
    //   });
    // }

    // if (colorList) {
    //   const { normalColor, delayColor, stopColor } = colorList;
    //   api.saveLineSetting({
    //     data: {
    //       ordinaryRunningTrain: normalColor,
    //       ordinaryStopTrain: stopColor,
    //       abnormalTrain: delayColor,
    //     },
    //   }).then((res) => {
    //     Storage.set(storageEnum.LINESVGCOLOR, colorList);
    //   }).catch(() => {
    //     Storage.set(storageEnum.LINESVGCOLOR, colorList);
    //   });
    // }

    const { 
      normalColor, stopColor, delayColor, timeout, atsSource,
    } = values;

    /** 更新路线主题 */
    updateLineTheme(values);

    /** 更新ats */
    lineApi.atsSwitch({ atsSource });

    /** 接口跟新 */
    api.saveLineSetting({
      data: {
        ordinaryRunningTrain: normalColor,
        ordinaryStopTrain: stopColor,
        abnormalTrain: delayColor,
        timeout,
        atsSource
      }
    });

    settingStore.setLineSetting({
      customCache: pick(values, ['trainNumType', 'assistDebug', 'trainIconTrainNoColor', 
                                'trainIconUserNameColor', 'useThemeType', 'themeColorStyle']),
      httpCache: pick(values, ['atsSource', 'timeout', 'version', 'normalColor', 'stopColor', 'delayColor', ])
    });

    /** 存储至本地 */
    // Storage.set(storageEnum.LINETRAINNUMSHOW, trainNumShow);
    // Storage.set(storageEnum.LINETRAINICONTYPE, trainNumType);
    message.success('修改成功');
    props.onComplete({ normalColor, stopColor, delayColor });
  };

  /**
   * @function
   * @desc 更新路线主题
   * @param values 
   */
  const updateLineTheme = (values: any) => {
    const { useThemeType } = values;
    const themeStyle = buildLineThemeStyle(useThemeType);
    appStore.setLineTheme(themeStyle);
  }

  /**
   * @function
   * @desc 颜色发生变化
   * @param param0
   */
  const handleColorChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    field: string,
  ) => {
    const value = event.target.value;
    setFormValue({
      ...formValue,
      [field]: value
    });
  };

  /**
   * @function
   * @desc 更新色系
   * @param param0 
   */
  // const updateColor = ({value, field}: {value: string, field: string}) => {
  //   const otherColorFields = Object.keys(defaultTrainColorList);

  //   if (!otherColorFields.includes(field)) {
  //     setFormValue({
  //       ...formValue,
  //       [field]: value
  //     });
  //   } else {
  //     Object.assign(colorList, {
  //       [field]: value,
  //     });
  //     setColorList({ ...colorList });
  //   }
  // }

  /**
   * @function
   * @desc checkbox发生变化
   * @param event 
   */
  const handleCheckedChange = (event: any, field: string) => {
    const value = event.target.checked;
    form.setFieldsValue({ [field]: value });
  }

  /**
   * @function
   * @desc 色系发生变化
   * @param color
   * @param field
   */
  const handleSketchPickerChange = (value: string, field: string) => {
    /** 更新表单 */
    form.setFieldsValue({ [field]: value });
    setFormValue({
      ...formValue,
      [field]: value
    });
  };

  /**
   * @function
   * @desc 色卡选项
   * @param color
   * @param field
   * @returns
   */
  const colorOption = (color: string, field: string) => (
    <Popover
      trigger="click"
      placement="bottom"
      content={
        <SketchPicker
          color={color}
          onChangeComplete={({ hex }) => handleSketchPickerChange(hex, field)}
        />
      }>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          columnGap: '5px',
        }}>
        <div
          style={{
            height: ' 20px',
            width: 20,
            background: color || '#fff',
            border: '1px solid #E6E6E6',
            borderRadius: '3',
          }}
        />
        <DownOutlined />
      </div>
    </Popover>
  );

  /**
   * @function
   * @desc 加载ats数据
   */
  // const loadAtsStatus = async () => {
  //   const data = await lineApi.atsSwitchStatus();
  //   handleFormChange(data.data.status, 'isPosition');
  // };

  useEffect(() => {
    // const timeout = Storage.get(storageEnum.TRAINTIMEOUT);
    // const trainNumShow = Storage.get(storageEnum.LINETRAINNUMSHOW);
    // const trainNumType = Storage.get(storageEnum.LINETRAINICONTYPE);
    // setFormValue({
    //   ...formValue,
    //   timeout,
    //   trainNumShow,
    //   trainNumType,
    // });

    /** 本地存储的色系列表 */
    // let storageColorList = Storage.get(storageEnum.LINESVGCOLOR);
    // if (!storageColorList) {
    //   /** 如果不存在的话，默认存储如下值 */
    //   storageColorList = {
    //     ...defaultTrainColorList,
    //   };

    //   Storage.set(storageEnum.LINESVGCOLOR, storageColorList);
    // }

    // setColorList({
    //   normalColor,
    //   delayColor,
    //   stopColor,
    // });

    // loadAtsStatus();

    /** 初始化表单 */
    form.setFieldsValue({
      ...getInitFormValue()
    });
  }, []);

  console.log('formValue', formValue)

  return (
    <Modal 
      title="设置" 
      open={true} 
      onCancel={handleCancel} 
      footer={null}
      width={550}
    >
      <Form
        {...layout}
        form={form}
        className="setting-form"
        name="setting-form"
        onFinish={onFinish}
      >
        <Divider orientation="left" plain>
          基础配置
        </Divider>
        <Form.Item name="atsSource" label="外部定位">
          <Radio.Group value={formValue.atsSource}>
            <Radio value={'MANAGEMENT'}>管理网ATS信源</Radio>
            <Radio value={'ASSISTANT'}>辅助网ATS信源</Radio>
            <Radio value={'NONE'}>蓝牙</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item name="timeout" label="超时时间">
          <InputNumber
            defaultValue={formValue.timeout}
            value={formValue.timeout}
            onChange={(event) => handleFormChange(event, 'timeout')}
            min={1}
            addonAfter="秒"
          />
        </Form.Item>
        <Form.Item name="version" label="软件版本号">
          <span>{formValue.version}</span>
        </Form.Item>
        <Form.Item label="正常运行中色号" name="normalColor">
          <Input
            onChange={(event) => handleColorChange(event, 'normalColor')}
            placeholder="请填写颜色"
            addonAfter={colorOption(formValue.normalColor!, 'normalColor')}
            style={{ width: '70%' }}
          />
        </Form.Item>
        <Form.Item label="超时运行中色号" name="delayColor">
          <Input
            onChange={(event) => handleColorChange(event, 'delayColor')}
            placeholder="请填写颜色"
            addonAfter={colorOption(formValue.delayColor!, 'delayColor')}
            style={{ width: '70%' }}
          />
        </Form.Item>
        <Form.Item label="靠站中色号" name="stopColor">
          <Input
            onChange={(event) => handleColorChange(event, 'stopColor')}
            placeholder="请填写颜色"
            addonAfter={colorOption(formValue.stopColor!, 'stopColor')}
            style={{ width: '70%' }}
          />
        </Form.Item>
        {/* <Form.Item label="车次/车号切换" name="trainNumShow">
          <Radio.Group defaultValue={formValue.trainNumShow}>
            <Radio value={'trainNum'}>车号</Radio>
            <Radio value={'trainNumber'}>车次号</Radio>
          </Radio.Group>
        </Form.Item> */}
        {/* <Form.Item label="行车预警" name="earlywarn">
          <Radio.Group defaultValue={formValue.earlywarn}>
            <Radio value={'openEarlywarn'}>打开</Radio>
            <Radio value={'closeEarlywarn'}>关闭</Radio>
          </Radio.Group>
        </Form.Item> */}
        <Form.Item label="列表图标" name="trainNumType">
          <Radio.Group defaultValue={formValue.trainNumType}>
            <Radio value={0}>样式1</Radio>
            <Radio value={1}>样式2</Radio>
          </Radio.Group>
        </Form.Item>

        <Divider orientation="left" plain>
          辅助调试
        </Divider>
        <Form.Item 
          label="" 
          name="assistDebug"
          className='form-item_assistDebug'
        >
          <Checkbox
            defaultChecked={formValue.assistDebug}
            onChange={(event) => handleCheckedChange(event, 'assistDebug')}
          >
            <span>开启辅助调试</span>
          </Checkbox>
        </Form.Item>
        
        <Divider orientation="left" plain>
          主题配置
        </Divider>
        <Form.Item 
          label="列车用户姓名色系" 
          name="trainIconUserNameColor"
        >
          <Input
            onChange={(event) => handleColorChange(event, 'trainIconUserNameColor')}
            placeholder="请填写颜色"
            addonAfter={colorOption(formValue.trainIconUserNameColor!, 'trainIconUserNameColor')}
            style={{ width: '70%' }}
          />
        </Form.Item>
        <Form.Item 
          label="列车列车号色系" 
          name="trainIconTrainNoColor"
        >
          <Input
            onChange={(event) => handleColorChange(event, 'trainIconTrainNoColor')}
            placeholder="请填写颜色"
            addonAfter={colorOption(formValue.trainIconTrainNoColor!, 'trainIconTrainNoColor')}
            style={{ width: '70%' }}
          />
        </Form.Item>
        {/* <Form.Item label="色系风格" name="useThemeType">
          <Radio.Group
            defaultValue={formValue.useThemeType}
          >
            <Radio value={'default'}>科技蓝</Radio>
            <Radio value={'white'}>数码白</Radio>
          </Radio.Group>
        </Form.Item> */}

        <Form.Item
          noStyle
          shouldUpdate={(prevValues, curValues) => prevValues.useThemeType !== curValues.useThemeType }
        >
          {({ getFieldValue }) =>
            getFieldValue('useThemeType') === 'custom' && (
              <Form.Item 
                label="自定义色系" 
                name="themeColorStyle"
              >
                <Input
                  onChange={(event) => handleColorChange(event, 'themeColorStyle')}
                  placeholder="请填写颜色"
                  addonAfter={colorOption(formValue.themeColorStyle!, 'themeColorStyle')}
                  style={{ width: '70%' }}
                />
              </Form.Item>
            )
          }
        </Form.Item>

        <Form.Item {...tailLayout} className="foot-form__item">
          <Button onClick={() => handleCancel()}>取消</Button>
          <Button type="primary" htmlType="submit">
            确认
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default LineSetting;
