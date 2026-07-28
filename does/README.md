# 项目文档索引

`does` 用于集中存放项目需求、架构和设计资料。业务代码、构建产物及临时文件不应放入此目录。

## 目录分类

```text
does/
├── README.md                    # 文档入口与维护约定
├── architecture/               # 工程架构与技术设计
├── requirements/               # 产品需求与业务规则
└── design/                     # UI/UX 设计资料
    ├── assets/                 # 可复用图片和插画素材
    └── previews/               # 页面设计稿、预览图和设计代码
        └── user-app/           # 用户端详细页面设计
```

## 架构文档

- [工程架构目录](architecture/directory-structure.md)

## 需求文档

- [同城跑腿用户端需求说明](requirements/user-uniapp-requirements.md)

## 设计资料

### 平台总览

- [用户端页面总览](design/previews/01-user-app-overview.png)
- [骑手端页面总览](design/previews/02-rider-app-overview-v2.png)
- [管理后台页面总览](design/previews/03-admin-console-overview.png)
- [全平台 UI/UX 设计说明](design/previews/同城跑腿平台_UIUX设计提示词_V1.0.md)

### 用户端详细设计

- [用户端视觉规范](design/previews/user-app/00-swiftdispatch/DESIGN.md)
- [首页设计预览](design/previews/user-app/01-index/screen.png)
- [首页设计代码](design/previews/user-app/01-index/code.html)
- [订单页设计预览](design/previews/user-app/02-order/screen.png)
- [订单页设计代码](design/previews/user-app/02-order/code.html)
- [个人中心设计预览](design/previews/user-app/03-mine/screen.png)
- [个人中心设计代码](design/previews/user-app/03-mine/code.html)

### 设计素材

- [帮我送骑手插画](design/assets/home-send-rider-generated-transparent.png)
- [帮我取配送员插画](design/assets/home-pick-courier-generated-transparent.png)

## 维护约定

- 新需求文档放入 `requirements/`，文件名使用小写英文和连字符；
- 技术方案、目录设计和架构决策放入 `architecture/`；
- 页面截图和设计导出文件放入 `design/previews/<client>/`；
- 可被客户端复用的图片和插画放入 `design/assets/`；
- 文档新增、移动或改名后，同步更新本索引及相关引用；
- 页面设计中的示例数据不自动视为产品需求，以 `requirements/` 中的文档为准；
- 不提交 `unpackage`、构建缓存和其他临时产物到文档目录。
