
// 拦截器
import defaultConfig from './config.js';
import { isString } from '../utils/type.js';
import Interceptor from './Interceptor.js';
import doRequest from './doRequest.js';
import CustomEventSource from './CustomEventSource.js';


// 可自动重试的幂等方法（POST/PATCH 等非幂等请求失败不重试）
const retryableMethods = ['GET','HEAD','OPTIONS','PUT','DELETE'];

// 判断错误是否值得重试（已取消、非幂等方法、4xx 业务错误不重试，网络错误/超时/5xx 重试）
function shouldRetry(config,error){
    if(!error){
        return false;
    }
    if(config.signal&&config.signal.aborted){
        return false;
    }
    if(!retryableMethods.includes(config.method)){
        return false;
    }
    if(typeof error.status === 'number'){
        return error.status >= 500 || error.status === 0;
    }
    return true;
}

class Ajax {
    constructor(instanceConfig = {}){
        // 实例默认配置
        this.defaults = Object.assign({},defaultConfig,instanceConfig);
        this.interceptors = {
            request: new Interceptor(),
            response: new Interceptor()
        };
    }
    // 通用请求方法
    async request(requestConfig,otherConfig){
        const _ = this;
        const config = {};
        // 参数规范化
        if(isString(requestConfig)){
            Object.assign(config,this.defaults,{
                url:requestConfig
            },otherConfig);
        }else{
            Object.assign(config,this.defaults,requestConfig);
        }
        if(!config.url){
            throw new Error('url is required');
        }
        if(!/^https?:\/\//i.test(config.url) && config.url.indexOf('//') !== 0){
            config.url = config.baseURL + config.url;
            config.baseURL = '';   // url已拼接完成，避免重试/重连时二次拼接
        }
        // 浅拷贝请求头，避免适配器写入Content-Type时污染defaults
        config.headers = Object.assign({},config.headers);
        config.method = config.method.toUpperCase();
        config.responseType = config.responseType.toLowerCase();
        // 请求拦截器队列处理
        const requestInterceptorChain = [];
        this.interceptors.request.forEach(function(interceptor) {
            requestInterceptorChain.unshift(interceptor.resolved, interceptor.rejected);
        });
        // 响应拦截器队列处理
        const responseInterceptorChain = [];
        this.interceptors.response.forEach(function(interceptor) {
            responseInterceptorChain.push(interceptor.resolved, interceptor.rejected);
        });
        // 队列处理
        const taskChain = [doRequest.bind(this),undefined];
        taskChain.unshift(...requestInterceptorChain); 
        taskChain.push(...responseInterceptorChain);
        taskChain.push(...[
            response=>response,
            function(error){
                if(config&&config.retryCount>0&&shouldRetry(config,error)){
                    config.retryCount--;
                    const delay = config.retryDelay||0;
                    config.retryDelay = Math.min(delay*2,8000);   // 指数退避
                    return new Promise(function(resolve){
                        setTimeout(function(){
                            resolve(_.request(config));
                        },delay);
                    });
                }else{
                    return Promise.reject(error);
                }
            }
        ]);
        let i = 0;
        let len = taskChain.length;
        let promise = Promise.resolve(config);
        while (i < len) {
            promise = promise.then(taskChain[i++], taskChain[i++]);
        }
        return promise;
    }
    // JSONP
    async jsonp(url, data, config){
        return this.request({
            method:'GET',
            url,
            data,
            ...config,
            responseType:'jsonp'
        });
    }
    createEventSource(url,data,config){
        const _ = this;
        const controller = new AbortController();
        const eventConfig = Object.assign({},_.defaults,config,{
            url,
            data:data||{},
            method:'GET',
            responseType:'stream',
            signal:controller.signal
        });
        // 合并请求头而非整体覆盖，保留用户自定义头
        eventConfig.headers = Object.assign({},_.defaults.headers,config&&config.headers,{
            'Accept': 'text/event-stream'
        });
        return new CustomEventSource(function(){
            return _.request(eventConfig);
        },{
            ...eventConfig,
            controller
        });
    }
}

// 快捷方法封装
['get', 'post', 'put', 'patch'].forEach(function(method){
    Ajax.prototype[method] = function(url, data, config) {
        return this.request({
            method,
            url,
            data,
            ...config
        });
    };
});
['delete', 'head', 'options'].forEach(function(method){
    Ajax.prototype[method] = function(url, config) {
        return this.request({
            method,
            url,
            data:null,
            ...config
        });
    };
});

export default Ajax;