export const digitalFlopConifg = (value: number) => ({
    number: [value],
    content: '{nt}',
    textAlign: 'left',
    style: {
      fill: '#fff',
      fontWeight: 'bold',
      fontSize: 23,
    },
});

/** 司机信息 column */
export const driverColumns = [
    {
        title: '司机工号',
        dataIndex: 'driver_act_code',
        key: 'driver_act_code',
        sorter: (a: any, b: any) => a['driver_act_code'] - b['driver_act_code'],
    },
    {
        title: '司机姓名',
        dataIndex: 'driver_act',
        key: 'driver_act',
        sorter: (a: any, b: any) => a['driver_act'].localeCompare(b['driver_act'], "zh"),
    },
    {
        title: '车次号',
        dataIndex: 'train_number',
        key: 'train_number',
        sorter: (a: any, b: any) => a['train_number'] - b['train_number'],
    },
    // {
    //     title: '测试',
    //     dataIndex: 'work_status',
    //     key: 'work_status',
    // }
]

export const trainColumns = [
    {
        title: '车号',
        dataIndex: 'train_num_act',
        key: 'train_num_act',
        sorter: (a: any, b: any) => a['train_num_act'] - b['train_num_act'],
    },
    
    {
        title: '司机姓名',
        dataIndex: 'driver_act',
        key: 'driver_act',
        sorter: (a: any, b: any) => a['driver_act'].localeCompare(b['driver_act'], "zh"),
    },
    {
        title: '车次号',
        dataIndex: 'train_number',
        key: 'train_number',
        sorter: (a: any, b: any) => a['train_number'] - b['train_number'],
    },
    {
        title: '目的地',
        dataIndex: 'destination_name',
        key: 'destination_name',
        sorter: (a: any, b: any) => a['destination_name'] - b['destination_name'],
    },
]

export const stationColumns = [
    {
        title: '编号',
        dataIndex: 'platformCode',
        key: 'platformCode',
        sorter: (a: any, b: any) => a['platformCode'].localeCompare(b['platformCode'], "en"),
    },
    {
        title: '站点名',
        dataIndex: 'platformName',
        key: 'platformName',
        sorter: (a: any, b: any) => a['platformName'].localeCompare(b['platformName'], "zh")
    }
]

export type IFilterType = 'driver' | 'train' | 'station'

export const searchOptions: Array<{
    value: string
    label: string
    type: IFilterType
}> = [
    {
      value: 'train_num_act',
      label: '车号',
      type: 'train'
    },
    {
      value: 'train_number',
      label: '车次号',
      type: 'driver'
    },
    {
      value: 'driver_act_code',
      label: '工号',
      type: 'driver'
    },
    {
      value: 'driver_act',
      label: '姓名',
      type: 'driver'
    },
]

export interface ITrainColorList {
    normalColor: string;
    delayColor: string;
    stopColor: string;
}
  
export const defaultTrainColorList = {
    normalColor: '#46BE04',
    delayColor: '#FF0033',
    stopColor: '#FF9900',
};
  
