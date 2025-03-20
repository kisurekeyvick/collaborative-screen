export enum localDictEnum {
    DATELIST = 'DATELIST'
}

export const localDict = new Map<localDictEnum, Array<{
    name: string
    value: number | string
    select?: boolean
    [key: string]: any
}>>([
    [localDictEnum.DATELIST, [
        { name: '周一', value: 1 },
        { name: '周二', value: 2 },
        { name: '周三', value: 3 },
        { name: '周四', value: 4 },
        { name: '周五', value: 5 },
        { name: '周六', value: 6 },
        { name: '周末', value: 0 },
    ]]
]);
