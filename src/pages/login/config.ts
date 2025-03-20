import { api } from '@/api';
import { storageEnum } from '@/service/enum/storageEnum';
import { Storage } from '@/utils/storage';

export const particlesOptions: any = {
    background: {
      color: {
        value: "#2f3447" ,
      },
    },
    fpsLimit: 60,
    interactivity: {
      events: {
        onClick: {
          enable: false,
          mode: "push",
        },
        onHover: {
          enable: true,
          mode: "repulse",
        },
        resize: true,
      },
      modes: {
        push: {
          quantity: 1,
        },
        repulse: {
          distance: 80,
          duration: 0.4,
        },
      },
    },
    particles: {
      color: {
        value: "#ffffff",
      },
      links: {
        color: "#ffffff",
        distance: 200,
        enable: true,
        opacity: 0.1,
        width: 2,
      },
      collisions: {
        enable: true,
      },
      move: {
        direction: "none",
        enable: true,
        outModes: {
          default: "bounce",
        },
        random: false,
        speed: 0.4,
        straight: false,
      },
      number: {
        density: {
          enable: true,
          area: 800,
        },
        value: 35,
      },
      opacity: {
        value: 0.2,
      },
      shape: {
        type: "circle",
      },
      size: {
        value: { min: 1, max: 5 },
      },
    },
    detectRetina: true,
};

/**
   * @function
   * @desc 加载用户信息
   */
export const loadUserInfo = () => {
  return new Promise((resolve, reject) => {
      api.getUserInfo().then(res => {
          if (res.code === 200) {
              const { roles, user } = res;
              const result = {
                roles, user,
                name: user?.nickName || ''
              };
              Storage.set(storageEnum.USERINFO, result);
              resolve(result);
          } else {
            reject('error')
          }
      }).catch((err) => {
        reject(err);
      });
  });
}

/**
 * @function
 * @desc 加载用户拥有的路线
 */
export const loadUserLinePermission = () => {
  return new Promise((resolve, reject) => {
    api.userLinePermission().then(res => {
        if (res.code === 200) {
            const { rows } = res;
            const lineList: string[] = rows.map((item: any) => item.lineCode);
            /** 本地缓存权限内可以看的路线 */
            Storage.set(storageEnum.PERMISSIONLINELIST, lineList);
            resolve('');
        } else {
          reject('error')
        }
    }).catch((err) => {
        reject(err);
    });
  });
}