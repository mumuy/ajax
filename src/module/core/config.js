import globalThis from '../runtime/globalThis.js';

export default {
    baseURL:(globalThis.location?globalThis.location.origin:''),   // 基础域
    method:'GET',                               // 请求方法
    url:'',                                     // 请求地址
    data:{},                                    // 请求参数
    headers:{},                                 // 请求头设置
    withCredentials:false,                      // 是否携带凭证
    crossDomain:true,                           // 是否跨域
    cache:false,                                // 是否使用浏览器缓存
    cacheTime:0,                                // 数据内存缓存时长(ms)，期间相同请求只发1次（进行中的请求共享等待），0为无缓存
    timeout:5000,                               // 超时时间
    jsonp:'callback',                           // jsonp回调函数引用
    jsonpCallback:null,                         // jsonp回调函数名称，缺省时按请求自动生成
    responseType:'json',                        // 响应数据格式
    withResponse:false,                         // 是否返回完整响应对象 {data,status,statusText,headers,config}（JSONP无响应元信息）
    dataFormatter:null,                         // 数据格式化处理
    retryCount:3,                               // 重试次数
    retryDelay:1000,                            // 重试基础延迟(ms)，指数退避
    signal:null,                                // 支持AbortController
    onTimeout:function(){},                     // 超时处理
}