import ChinaArea from '@/utils/chinaUtil/chinaArea.json';

type areaItemList = typeof ChinaArea

interface IAreaItem {
    label: string;
    value: string;
    children: {
        label: string;
        value: string;
        children: {
            label: string;
            value: string;
        }[];
    }[]
}

/**
 * @function
 * @desc 根据code获取name
 * @param areaCodeList 
 * @returns 
 */
export const getAreaNameList = (areaCodeList: string[]) => {
    console.log('ChinaArea', ChinaArea)
    const nameList: string[] = [];
    let parent: IAreaItem | undefined = undefined;
    areaCodeList.forEach((code, index: number) => {
        if (index === 0) {
            const target = ChinaArea.find(i => i.value === code);
            parent = target;
            nameList.push(target!.label);
        } else if (index === 1 && parent) {
           const target = parent.children.find(i => i.value === code);
           //@ts-ignore
           parent = target;
           nameList.push(target!.label);
        } else if (index === 2 && parent) {
            const target = parent.children.find(i => i.value === code);
            //@ts-ignore
            parent = target;
            nameList.push(target!.label);
        }
    });

    return nameList;
}