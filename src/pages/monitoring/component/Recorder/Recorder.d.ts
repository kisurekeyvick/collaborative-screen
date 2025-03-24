/*
 * @Author             : Felix
 * @Email              : 307253927@qq.com
 * @Date               : 2023-05-08 10:48:06
 * @LastEditors        : Felix
 * @LastEditTime       : 2023-05-08 12:14:31
 */
export default class Recorder {
  constructor(onaudioprocess?: Function | undefined);
  ready(): Promise<void>;
  start(): void;
  stop(): void;
}