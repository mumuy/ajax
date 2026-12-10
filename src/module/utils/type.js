export function isObject(value){
    return value != null && (typeof value == 'object' || typeof value == 'function');
}

export function isNumber(value){
    return typeof value==='number'&&!isNaN(value);
}

export function isString(value){
    return (typeof value=='string');
}

export function isArray(value){
    return Array.isArray(value);
}

export function isElement(value){
    return value instanceof Element;
}

export function isFormData(value){
    return value instanceof FormData;
}

export function isArrayBufferView(value) {
    return ArrayBuffer.isView(value);
}

export function isURLSearchParams(value){
    return value instanceof URLSearchParams;
}

export function isXML(value){
    return (typeof value === 'string' && /^<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s+\/>)$/i.test(value));
}