# 项目结构说明
+ monitoring
```txt
基于data-monitor-new，分支dev，于2024年8月8日，迁移代码至该项目。整体逻辑不变，只调整布局。
```
+ jobaStation
+ threeDView

# 快速登录功能
```txt
快速登录支持url参数：datamonitorToken、token、lineCode、redirect
datamonitorToken和token是一个意思，都代表加密的token
lineCode代表选中的路线
redirect代表要展示的页面，页面一共分为3种：monitoring、jobaStation、threeDView，其中monitoring代表路线图、jobaStation代表车站图，threeDView代表3D图
```

# 待调整
+ LineEarlyWarn组件
```tsx
import { BorderBox10, BorderBox12 } from '@jiaminghi/data-view-react';
```
+ InfoPublicNotice组件
```txt
需要加载对应的公告与通知数据
```