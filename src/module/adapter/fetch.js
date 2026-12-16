import transformRequest from "../core/transformRequest.js";
import { toQueryString, toXML } from "../utils/formatter.js";

export default async function(config){
    let url = config.url;
    const params = {
        method:config.method,
        credentials:'omit',
        headers:config.headers,
        cache:config.cache?'default':'no-store',
        mode:config.crossDomain?'cors':'same-origin',
        signal: config.signal
    };
    if(config.withCredentials){
        params.credentials = config.crossDomain?'include':'same-origin';
    }
    if(config.method==='GET'){
        let queryString = toQueryString(config.data);
        if(queryString){
            url += (url.includes('?')?'&':'?')+queryString;
        }
    }else{
        params.body = transformRequest(config.data, params.headers, config.dataFormatter);
    }
    // 超时处理
    let timedOut = false;
    const hander = setTimeout(function() {
        timedOut = true;
        config.onTimeout();
    }, config.timeout);
    // 发起请求
    let response;
    try{
        response = await fetch(url, params);
    }catch(error){
        clearTimeout(hander);
        if(timedOut){
            throw new Error('timeout');
        }
        if(config.signal&&config.signal.aborted){
            throw new Error('abort');
        }
        throw error;
    }
    clearTimeout(hander);
    if(!response.ok){
        const error = new Error('HTTP '+response.status+' '+response.statusText);
        error.status = response.status;
        error.response = {status:response.status,statusText:response.statusText,headers:Object.fromEntries(response.headers),config};
        throw error;
    }
    if(config.responseType=='stream'){
        return response.body;
    }
    let data = null;
    if(response.status !== 204){
        if(config.responseType=='json'&&response.json){
            data = await response.json();
        }else if(config.responseType=='text'&&response.text){
            data = await response.text();
        }else if(config.responseType=='xml'&&response.text){
            data = await response.text().then(toXML);
        }else{
            data = await response.blob();
        }
    }
    if(config.withResponse){
        return {data,status:response.status,statusText:response.statusText,headers:Object.fromEntries(response.headers),config};
    }
    return data;
}