import { isFormData, isArrayBufferView, isURLSearchParams, isString } from '../utils/type.js';

// 接口数据内存缓存（非浏览器缓存）：cacheTime>0 内相同请求只发起一次，
// 进行中的相同请求不重发、共享等待，响应回来后各方回调分别执行
const store = new Map();

// 无法序列化进缓存键的请求数据不参与缓存，避免不同数据生成相同键
function isCacheableData(data){
    if(data==null || isString(data) || typeof data==='number' || typeof data==='boolean'){
        return true;
    }
    if(isURLSearchParams(data)){
        return true;
    }
    return !(
        isFormData(data) ||
        isArrayBufferView(data) ||
        (typeof Blob!=='undefined' && data instanceof Blob) ||
        (typeof Document!=='undefined' && data instanceof Document)
    );
}

// 是否启用数据缓存（cacheTime=0 即无缓存；流式响应不可复用，不缓存）
export function isCacheable(config){
    return config.cacheTime>0 && config.responseType!=='stream' && isCacheableData(config.data);
}

// 缓存键：方法 + 完整地址 + 序列化参数 + 响应形态（withResponse 结果结构不同，不可共享）
export function buildKey(config){
    let data = config.data;
    let serialized = isURLSearchParams(data)?data.toString():JSON.stringify(data);
    return config.method+' '+config.url+' '+serialized+' '+(config.withResponse?1:0);
}

// 命中返回请求 Promise（含进行中的），过期返回 null
export function read(key){
    const entry = store.get(key);
    if(!entry){
        return null;
    }
    if(entry.expires!==0 && entry.expires<=Date.now()){
        store.delete(key);
        return null;
    }
    return entry.promise;
}

// 记录请求 Promise，expires=0 表示进行中（供同参请求共享等待）；成功后开始计时，失败立即移除
export function remember(key,promise,cacheTime){
    const entry = {promise,expires:0};
    store.set(key,entry);
    promise.then(function(){
        if(store.get(key)===entry){
            entry.expires = Date.now()+cacheTime;
        }
    },function(){
        if(store.get(key)===entry){
            store.delete(key);
        }
    });
    return promise;
}
