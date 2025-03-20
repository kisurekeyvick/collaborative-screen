import html2canvas from 'html2canvas';

/**
 * @function
 * @desc 获取html截图
 * @param dom 
 * @returns 
 */
export const getDomBase64PicByHtml2canvas = (dom: HTMLElement) => {
    return new Promise((resolve) => {
        html2canvas(dom, {
            allowTaint: false,
            useCORS: true,
            backgroundColor: '#1a1a1a'
        }).then((canvas) => {
            const img = canvas.toDataURL('image/png');
            console.log('img', img)
            resolve(img);
        });
    });
}

/**
 * @function
 * @desc 构建随机数
 * @returns 
 */
export function getUUId() {
    function S4() {
        return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    }
    return (S4() + S4() + "-" + S4() + "-" + S4() + "-" + S4() + "-" + S4() + S4() + S4());
}

/**
 * @function
 * @desc 下载文件
 * @param file 
 * @param filename 
 */
export const downLoadFile = (file: Blob, filename:string) => {

    const downloadElement = document.createElement('a')
    const href = window.URL.createObjectURL(file)

    downloadElement.href = href
    downloadElement.download = filename
    document.body.appendChild(downloadElement)
    downloadElement.click()
    document.body.removeChild(downloadElement) // 下载完成移除元素
    window.URL.revokeObjectURL(href) // 释放掉blob对象

}

/**
 * @function
 * @desc 循环执行某个方法
 * @param func 
 * @param time 
 * @returns 
 */
export const loopRunFunction = (func: Function, time: number) => {
    let timer: NodeJS.Timer | null = null;
    timer = setInterval(() => {
        func();
    }, time);

    return () => {
        clearInterval(timer as NodeJS.Timer);
    }
}

/**
 * @function
 * @desc 获取哈希路由参数
 * @param key 
 * @param func 
 * @returns 
 */
export const getHashQuery = (key: string, func?: string) => {
    let reg = new RegExp('(^|&)' + key + '=([^&]*)(&|$)');
    let query = window.location.hash.replace(/.*\?/, '');
    let r = query.substr(0).match(reg);
    if (r !== null) {
      if (!func || func === 'decodeURI' || typeof func === 'undefined') {
        return decodeURI(r[2]);
      } else if (func === 'unescape') {
        return unescape(r[2]);
      } else if (func === 'decodeURIComponent') {
        return decodeURIComponent(r[2]);
      }
    } else {
      return null;
    }
}

/**
 * @function
 * @desc 提取富文本内容
 * @param htmlString 
 * @returns 
 */
export const stripHtmlTags = (htmlString: string) =>  {
    return htmlString.replace(/<[^>]*>?/gm, '');
}