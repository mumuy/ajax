import globalThis from '../runtime/globalThis.js';
import {toQueryString} from "../utils/formatter.js";

let seed = 0;

export default async function(config){
    return new Promise(function(resolve, reject){
        // 每次请求生成唯一回调名，避免并发请求互相覆盖
        let callback = config.jsonpCallback || ('jsonp_'+Date.now()+'_'+(seed++));
        // 插入动态脚本及回调函数
        let $head = document.getElementsByTagName('head')[0]||document.documentElement;
        let $script = document.createElement('script');
        $head.appendChild($script);
        $script.setAttribute('referrerPolicy','no-referrer');
        let hander = null;
        function cleanup(){
            if($script.parentNode){
                $script.parentNode.removeChild($script);
            }
            delete globalThis[callback];
            if(hander){
                clearTimeout(hander);
            }
        }
        // 回调处理
        globalThis[callback] = function (json) {
            cleanup();
            resolve(json);
        };
        $script.onerror = function(){
            cleanup();
            reject(new Error('jsonp load error'));
        };
        // 发送请求
        let patch = {};
        if(!config.cache){
            patch['v'] = '_'+Date.now();
        }
        patch[config.jsonp] = callback;
        let url = config.url;
        let queryString = toQueryString(config.data,patch);
        if(queryString){
            url += (url.includes('?')?'&':'?')+queryString;
        }
        $script.src = url;
        // 超时处理
        hander = setTimeout(function(){
            cleanup();
            config.onTimeout();
            reject(new Error('timeout'));
        }, config.timeout);
    });
}