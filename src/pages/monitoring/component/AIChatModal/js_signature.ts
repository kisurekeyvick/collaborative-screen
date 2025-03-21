/*
 * @Author             : Felix
 * @Email              : 307253927@qq.com
 * @Date               : 2024-11-26 09:43:37
 * @LastEditors        : Felix
 * @LastEditTime       : 2025-02-18 13:54:20
 */
import { md5 } from "js-md5";

/** get请求、非json对象和formdata不签名 */
export function sulinkSignature(params = {} as any, appkey: string, secret: string) {
  const timestamp = Date.now();
  // 非json对象不对body进行签名
  if (params instanceof FormData || Object.prototype.toString.apply(params) !== "[object Object]") {
    params = {};
  }
  const map = { ...params, AccessKey: appkey, Timestamp: timestamp };
  // 按照请求参数名的字母升序排列非空请求参
  const keys = Object.keys(map)
    .sort()
    .filter((k) => map[k] !== null && map[k] !== undefined && map[k] !== "");
  let signString =
    keys
      .map((k) => {
        let value = map[k];
        let type = Object.prototype.toString.apply(value);
        if (type === "[object Object]" || type === "[object Array]") {
          value = JSON.stringify(value);
        }
        return `${javaUrlEncode(k)}=${javaUrlEncode(value)}`;
      })
      .join("&") + `&SecretKey=${secret}`;
  return {
    brand: "yzssulink",
    timestamp,
    signature: md5(signString).toUpperCase()
  };
}

/** 保持与 Java URLEncoder 一致 */
function javaUrlEncode(str: string) {
  return encodeURIComponent(str)
    .replace(/%20/g, "+") // 保持与 Java URLEncoder 一致
    .replace(/'/g, "%27")
    .replace(/!/g, "%21")
    .replace(/~/g, "%7E")
    .replace(/\*/g, "%2A")
    .replace(/\(/g, "%28")
    .replace(/\)/g, "%29");
}
