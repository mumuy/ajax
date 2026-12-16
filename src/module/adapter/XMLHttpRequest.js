import transformRequest from "../core/transformRequest.js";
import { isFormData } from '../utils/type.js';
import { toQueryString } from "../utils/formatter.js";

// 解析 XHR 响应头为对象（键名统一小写）
function parseResponseHeaders(xhr){
    const result = {};
    (xhr.getAllResponseHeaders()||'').split('\n').forEach(function(line){
        const i = line.indexOf(':');
        if(i>0){
            result[line.slice(0,i).trim().toLowerCase()] = line.slice(i+1).trim();
        }
    });
    return result;
}

export default async function(config){
    return new Promise(function(resolve, reject){
        // 已取消的信号直接终止，不发送请求
        if(config.signal&&config.signal.aborted){
            reject(new Error('abort'));
            return;
        }
        let xhr = new XMLHttpRequest();
        if(isFormData(config.data)){
            config.method = 'POST';
        }
        xhr.withCredentials = config.withCredentials;
        if(['arraybuffer','blob','document'].includes(config.responseType)){
            xhr.responseType = config.responseType;
        }
        // 发送请求
        if (config.method == 'GET') {
            let patch = {};
            if(!config.cache){
                patch['v'] = '_'+Date.now();
            }
            let url = config.url;
            let queryString = toQueryString(config.data,patch);
            if(queryString){
                url += (url.includes('?')?'&':'?')+queryString;
            }
            xhr.open(config.method, url, true);
            for(let name in config.headers){
                xhr.setRequestHeader(name,config.headers[name]);
            }
            xhr.send(null);
        }else{
            xhr.open(config.method, config.url, true);
            const data = transformRequest(config.data, config.headers, config.dataFormatter);
            for(let name in config.headers){
                xhr.setRequestHeader(name,config.headers[name]);
            }
            xhr.send(data);
        }
        // 超时处理
        let requestDone = false;
        let hander = setTimeout(function() {
            requestDone = true;
            if(xhr.readyState != 4){
                xhr.abort();
                config.onTimeout();
                reject(new Error('timeout'));
            }
        }, config.timeout);
        // 外部取消信号处理
        if(config.signal){
            config.signal.addEventListener('abort',function(){
                requestDone = true;
                hander && clearTimeout(hander);
                xhr.abort();
                reject(new Error('abort'));
            },{ once:true });
        }
        // 状态处理
        xhr.addEventListener('loadend',() => {
            if(!requestDone){
                hander && clearTimeout(hander);
                // withResponse 时按完整响应对象交付
                const toResult = function(data){
                    return config.withResponse?{data,status:xhr.status,statusText:xhr.statusText,headers:parseResponseHeaders(xhr),config}:data;
                };
                if(xhr.status>=200 && xhr.status<300||xhr.status == 304) {
                    let data = config.responseType == "xml" ? xhr.responseXML : (xhr.responseType ? xhr.response : xhr.responseText);
                    if (config.responseType == "json") {
                        if(xhr.status == 204){
                            resolve(toResult(null));
                            return;
                        }
                        try{
                            data = JSON.parse(data);
                        }catch(error){
                            reject(error);
                            return;
                        }
                    }
                    resolve(toResult(data));
                } else {
                    const error = new Error(xhr.response || ('HTTP '+xhr.status));
                    error.status = xhr.status;
                    error.response = {status:xhr.status,statusText:xhr.statusText,headers:parseResponseHeaders(xhr),config};
                    reject(error);
                }
            }
        });
    });
}