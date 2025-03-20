export default class EventEmitter {
    /** 订阅者列表 */
    subscriber: {
        [key: string]: Array<Function>
    } = {};
 
    /**
     * @function
     * @desc 订阅
     * @param key 
     * @param fn 
     */
    subscribe(key: string, fn: Function) {
        if (!Array.isArray(this.subscriber[key])) {
            this.subscriber[key] = [];
        }
        this.subscriber[key].push(fn);
    }
 
    /**
     * @function
     * @desc 取消单个订阅
     * @param key 
     * @param fn 
     */
    unsubscribe(key: string, fn: Function) {
        const subscribers = this.subscriber[key] || [];
        this.subscriber[key] = subscribers.filter((_fn) => _fn !== fn);
    }
 
    /**
     * @function
     * @desc 取消所有订阅
     * @param key 
     */
    unsubscribeAll(key: string) {
        this.subscriber[key] = [];
    }
 
    /**
     * @function
     * @desc 发布
     * @param key 
     * @param args 
     */
    publish(key: string, ...args: Array<any>) {
        const subscribers = this.subscriber[key] || [];
        if (subscribers.length === 0) {
            console.log("has't subscriber");
        }
    
        subscribers.forEach((subscriber) => {
            subscriber.apply(this, args);
        });
    }
}