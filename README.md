### 使用方法
```javascript
ajax({
    method:'GET',
    url:'https://passer-by.com/',
    data:{
        keyword:'test'
    }
}).then(function(json){
    console.log(json);
});
```

<table width="100%">
<caption><h3>参数说明</h3></caption>
<thead>
    <tr>
	<th width="150">参数</th>
	<th width="120">默认值</th>
	<th>说明</th>
    </tr>
</thead>
<tbody>
	<tr>
	<td>baseURL</td>
	<td>location.origin</td>
	<td>基础域</td>
    </tr>
    <tr>
	<td>method</td>
	<td>'GET'</td>
	<td>请求方法</td>
    </tr>
    <tr>
	<td>url</td>
	<td>-</td>
	<td>请求地址</td>
    </tr>
    <tr>
	<td>data</td>
	<td>{}</td>
	<td>请求参数</td>
    </tr>
    <tr>
	<td>headers</td>
	<td>{}</td>
	<td>请求头设置</td>
    </tr>
	<tr>
	<td>withCredentials</td>
	<td>false</td>
	<td>是否携带凭证</td>
    </tr>
    <tr>
	<td>crossDomain</td>
	<td>false</td>
	<td>是否跨域</td>
    </tr>
    <tr>
	<td>cache</td>
	<td>false</td>
	<td>是否设置缓存</td>
    </tr>
	<tr>
	<td>cacheTime</td>
	<td>0</td>
	<td>数据内存缓存时长(ms)，期间相同请求（方法+地址+参数）只发起1次，进行中的调用共享同一请求、回调分别执行；0为无缓存</td>
    </tr>
    <tr>
	<td>timeout</td>
	<td>5000</td>
	<td>超时时间</td>
    </tr>
	<tr>
	<td>signal</td>
	<td>null</td>
	<td>AbortController 的 AbortSignal，取消进行中的请求（fetch/XHR/JSONP 通用）</td>
    </tr>
	<tr>
	<td>retryCount</td>
	<td>3</td>
	<td>失败重试次数，仅对幂等方法（GET/HEAD/OPTIONS/PUT/DELETE）生效，POST/PATCH 不重试</td>
    </tr>
	<tr>
	<td>retryDelay</td>
	<td>1000</td>
	<td>重试基础延迟(ms)，指数退避，上限8000</td>
    </tr>
    <tr>
	<td>jsonp</td>
	<td>callback</td>
	<td>jsonp回调函数引用</td>
    </tr>
    <tr>
	<td>jsonpCallback</td>
	<td>jsonp_20240823</td>
	<td>jsonp回调函数名称</td>
    </tr>
	<tr>
	<td>responseType</td>
	<td>'json'</td>
	<td>响应数据格式</td>
    </tr>
	<tr>
	<td>withResponse</td>
	<td>false</td>
	<td>true 时返回完整响应对象 {data,status,statusText,headers,config}；失败时错误对象同样携带 response（status/statusText/headers）；JSONP 无响应元信息，不适用</td>
    </tr>
	<tr>
	<td>dataFormatter</td>
	<td>null</td>
	<td>数据格式化处理</td>
    </tr>
    <tr>
	<td>onTimeout</td>
	<td>function(){}</td>
	<td>超时时触发函数</td>
    </tr>
</tbody>
</table>

### 构建说明
`dist` 目录不纳入版本库，由 GitHub Actions 在 main 分支推送后自动构建，并上传为固定 tag `dist` 的 Release 附件：

```
https://github.com/mumuy/ajax/releases/download/dist/ajax.min.js
https://github.com/mumuy/ajax/releases/download/dist/ajax.min.mjs
```

npm 发布由 `prepack` 自动构建，不受影响。本地调试请执行：

```shell
npm install --legacy-peer-deps
npm run build
```
