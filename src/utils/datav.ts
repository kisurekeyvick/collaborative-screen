const { abs, sqrt, sin, cos, max, min, PI } = Math
export function getCircleRadianPoint (x: number, y: number, radius: any, radian: any): any {
    return [x + cos(radian) * radius, y + sin(radian) * radius]
}
  
export function observerDomResize(dom: any, callback: any) {
    const MutationObserver =
      window.MutationObserver ||
      //@ts-ignore
      window.WebKitMutationObserver ||
      //@ts-ignore
      window.MozMutationObserver
  
    const observer = new MutationObserver(callback)
  
    observer.observe(dom, {
      attributes: true,
      attributeFilter: ['style'],
      attributeOldValue: true
    })
  
    return observer
}

export function uuid (hasHyphen?: any) {
    return (hasHyphen ? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx' : 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx').replace(/[xy]/g, function (c) {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
}

/**
 * @function
 * @desc 根据尺寸获取百分比
 * @param param0 
 */
const designWidth = 1920;
const designHeight = 1080;
export const updatSizeToVHAndVW = (
  value: string | number, 
  type: 'width' | 'height'
) => {
  if (type === 'width') {
    return (Number(value) / designWidth) * 100 + 'vw';
  }

  return (Number(value) / designHeight) * 100 + 'vh';
}

export function co(gen: any) {
  let destroyed = false

  // 处理 return 之后 resume 的问题
  let stop = false

  let val: any = null

  if (typeof gen === 'function') gen = gen()

  if (!gen || typeof gen.next !== 'function') return () => ({})

  Promise.resolve().then(() => {
    destroyed || next(gen.next())
  })

  return {
    end () {
      destroyed = true

      Promise.resolve().then(() => {
        gen.return()

        gen = null
      })
    },
    pause () {
      if (!destroyed) { stop = true }
    },
    resume () {
      const oldVal = val

      if (!destroyed && stop) {
        stop = false

        Promise.resolve(val).then(function () {
          if (!destroyed && !stop && oldVal === val) { next(gen.next()) }
        })
      }
    }
  }

  function next(ret: any) {
    if (ret.done) return ret.value

    val = ret.value

    return Promise.resolve(ret.value).then(() => {
      (!destroyed && !stop) && next(gen.next())
    })
  }
}