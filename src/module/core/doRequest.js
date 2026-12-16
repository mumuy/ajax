// 异步请求示例
import XMLHttpRequest_adapter from '../adapter/XMLHttpRequest.js';
import fetch_adapter from '../adapter/fetch.js';
import jsonp_adapter from '../adapter/jsonp.js';
import { isCacheable, buildKey, read, remember } from './cache.js';

async function send(config){
    // 根据环境支持情况选择适配器
    let result = null;
    if(config.responseType=='jsonp'){
        result = await jsonp_adapter(config);
    }else if(typeof fetch != 'undefined'){
        result = await fetch_adapter(config);
    }else if(typeof XMLHttpRequest != 'undefined'){
        if(config.responseType=='stream'){
            throw new Error('stream response requires fetch');
        }
        result = await XMLHttpRequest_adapter(config);
    }else{
        throw new Error('no available adapter');
    }
    return result;
}

export default async function(config){
    // 数据缓存：cacheTime 内相同请求（方法+地址+参数）只发起一次，进行中的请求同样共享，各方回调分别执行
    if(isCacheable(config)){
        const key = buildKey(config);
        const cached = read(key);
        if(cached){
            return cached;
        }
        return remember(key,send(config),config.cacheTime);
    }
    return send(config);
}