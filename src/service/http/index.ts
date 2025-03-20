import { message, Modal, Button, Space } from 'antd';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { storageEnum } from '@/service/enum/storageEnum';
import { Storage } from '@/utils/storage';
import { downLoadFile } from '@/utils/common';

export interface IResponseData {
  code: number | string
  message: string
  data: {
    [key: string]: any
  }
  [key: string]: any
}

export interface IRequestParmas {
  url: string
  method: 'POST' | 'GET' | 'DELETE' | 'PATCH' | 'PUT',
  data: {
    [key: string]: any
  },
  baseURL?: string | any
  header?: {
    [key: string]: any
  }
  config?: {
    /** 是否为完整的url */
    isIntactUrl?: boolean
    /** 超时 */
    timeout?: number
  }
  [key: string]: any
}

export interface IBlobParams {
  type: 'xls' | 'xlsx' | any
  name: string
}

interface Options {
  withMessage: boolean ;
}

class Request {
  instance: AxiosInstance;
  config: AxiosRequestConfig = {};
  options: Partial<Options> = {};

  constructor(config: AxiosRequestConfig, options: Partial<Options> = {}) {
    this.config = {
      baseURL: '/', //import.meta.env.VITE_BASE_URL,
      timeout: 60000,
      withCredentials:true,
      ...config,
    };

    this.options = options;
    this.instance = axios.create(this.config);
    this.interceptorReq();
    this.interceptorRes();
  }

  /**
   * @function
   * @desc 拦截url进行改造
   * @param parmas 
   * @returns 
   */
  requestUrlIntercept(parmas: IRequestParmas) {
    const {
      url, method, data = {}, config,
    } = parmas;
  
    let finalUrl = `${url}`;
  
    if (config?.isIntactUrl) {
      /** 如果是完整的url，则直接返回 */
      return finalUrl;
    }
  
    const objectLength = Object.keys(data).length;
    if ((method === 'GET' || method === 'DELETE') && objectLength > 0) {
      finalUrl += '?';
      Object.keys(data).forEach((key, index) => {
        finalUrl += `${key}=${data[key]}${(index + 1) === objectLength ? '' : '&'}`;
      });
    }
  
    return finalUrl;
  }

  /**
   * @function
   * @desc 拦截请求
   */
  private interceptorReq() {
    this.instance.interceptors.request.use(
      (config) => {
        const token = Storage.get(storageEnum.TOKEN);
        config.headers['Authorization'] = token || 'Bearer test1';
        return config;
      },
      (error) => error,
    );
  }

  /**
   * @function
   * @desc 请求响应拦截
   */
  private interceptorRes() {
    this.instance.interceptors.response.use(
      async (response) => {
        let canContinue = false;
        if (response.request.responseURL.includes('auth/login')) {
          canContinue = await this.loginInterceptor(response);
        } else {
          canContinue = await this.codeInterceptor(response);
        }

        if (!canContinue) {
          let errorMsg = '';
          if (response.request.responseURL.includes('auth/login')) {
            errorMsg = response?.data?.msg;
          } else {
            errorMsg = response?.data?.message ?? 'Error';
          }

          return Promise.reject(errorMsg);
        }

        return response;
      },
      async (error) => {
        if (this.options?.withMessage) {
          this.errorMessage(error.message);
        }

        if (axios.isCancel(error)) {
          return Promise.reject(error);
        }

        return Promise.reject(error);
      },
    );
  }

  /**
   * @function
   * @desc 登陆接口code拦截
   * @param response 
   * @returns 
   */
  private loginInterceptor(response: AxiosResponse<any>): Promise<boolean> {
    return new Promise((resolve) => {
      const responseData = response.data;
      const { code, msg, data } = responseData;
      if (code === 200) {
        resolve(true);
      } else {
        Modal.warning({
          title: '提示',
          content: `${msg}`,
          okText: '知道了',
          onOk: () => {
              Modal.destroyAll();
              /** 设置token为无效的 */
              Storage.set(storageEnum.TOKEN, null);
              resolve(false);
            }
        });
      }
    })
  }

  /**
   * @function
   * @des 接口code拦截
   * @param response 
   */
  public codeInterceptor(response: AxiosResponse<any>): Promise<boolean> {
    return new Promise((resolve) => {
      const responseData = response.data;
      const code = Number(responseData.code);
      const message = responseData.msg;
      /** token过期码 */
      const tokenPastCode = 401;
      /** 错误码 */
      const errorCodeList = [400, 401, 403, 404, 405, 423, 429, 500, 501, 900, 901, 999];

      if (tokenPastCode === code || message === '登录状态已过期') {
        Modal.warning({
          title: 'token已过期',
          content: '请点击按钮，返回登录页',
          okText: '知道了',
          onOk: () => {
              Modal.destroyAll();
              /** 设置token为无效的 */
              Storage.set(storageEnum.TOKEN, null);
            //   appStore.setToken('');
            //   appStore.setPageStatus('loginPage');
              window.location.href = `/`;
              resolve(false);
            }
        });
      } else if (errorCodeList.includes(code)) {
        this.errorMessage(message);
        resolve(false);
      } else {
        resolve(true);
      }
    });
  }

  /**
   * @function
   * @desc 错误提示
   * @param err 
   * @param duration 
   */
  errorMessage = (err: string, duration = 3) => {
    message.error(err, duration);
  };
}

/** 通用的axios请求实例 */
const commonRequest = new Request({
  headers: {
    'content-type': 'application/json'
  }
}, { withMessage: true });
const axiosCommonInstance = commonRequest.instance;

/** formData类型的axios请求实例 */
const axiosFormDataInstance = new Request({
  headers: {
    'content-type': 'multipart/form-data;'
  }
}, { withMessage: true }).instance;

const axiosInstanceList: {
  [key: string]: AxiosInstance
} = {
  'application/json': axiosCommonInstance,
}

/**
 * @function
 * @desc 下载文件流
 * @param response 
 */
const downLoadFileStream = (response: AxiosResponse<any>, blobParams?: IBlobParams) => {
  const file = new Blob([response.data], { type: response.headers['content-type'] });
  /** 读取后端给的文件名*/
  const disposition = response.headers['content-disposition'];
  let filename = '未命名文件.xls';
  if (blobParams) {
    filename = `${blobParams.name}.${blobParams.type}`;
  } else if (disposition) {
    filename = decodeURI(response.headers['content-disposition'].split('filename=')[1])
  }
  
  downLoadFile(file,filename);
}


/** 业务层调用http位置 */
export async function useRequest(params: Partial<IRequestParmas>, blobParams?: IBlobParams) {
  try {
    /** 合并后的参数 */
    const finalParams = {...params} as IRequestParmas;
    /** 拦截url */
    finalParams.url = commonRequest.requestUrlIntercept(finalParams);

    let response: AxiosResponse<any>
    if (params?.header?.['content-type'] === 'multipart/form-data' ) {
      const formData = params?.data?.formData; 
      response = await axiosFormDataInstance.post(finalParams.url, formData, {
        headers: {
          ...params.header,
          'content-type': 'multipart/form-data' 
        }
      });
    } else if (params.header) {
      /** 如果存在自定义的header */
      const contentTypevalue = params?.header['content-type'];
      response = await axiosInstanceList[contentTypevalue].request(finalParams);
    } else {
      response = await axiosCommonInstance.request(finalParams);
    }

    const { responseType } = params;

    if (responseType === "blob") {
      downLoadFileStream(response, blobParams);
    }

    return response.data;
  } catch (error) {
    return Promise.reject(error);
  }
};
