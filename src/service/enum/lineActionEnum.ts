export enum lineActionEnum {
    /** 重置轨道路线图 */
    'ADAPTLINECHART' = 'ADAPTLINECHART',
    /** 列车颜色发生变化 */
    'TRAINCOLORCHANGE' = 'TRAINCOLORCHANGE',
    /** 点击司机列表、列车列表、站点列表，切换视图 */
    'LOCATIONLINECHART' = 'LOCATIONLINECHART',
    /** 列车喇叭，展示喇叭icon */
    'EARLYWARN' = 'EARLYWARN',
    /** lineCode发生改变 */
    'LINECODECHANGE' = 'LINECODECHANGE',
    /** 重新渲染路线图 */
    'REFRESHLINECHART' = 'REFRESHLINECHART',
}