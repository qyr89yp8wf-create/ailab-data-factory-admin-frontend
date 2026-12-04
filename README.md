# 多产品后台管理原型

提供统一用户管理、产品权限配置、日志与多模态资源管理。

## 在线访问与文档

- [打开在线原型](https://qyr89yp8wf-create.github.io/ailab-data-factory-admin-frontend/)
- [产品需求说明书（PRD，Markdown）](docs/PRD.md)：文档版本 **1.2**，更新于 **2026-12-04**，包含功能范围、字段、交互规则、验收清单及代码追溯。
- [查看／下载 PRD 原始 Markdown](https://raw.githubusercontent.com/qyr89yp8wf-create/ailab-data-factory-admin-frontend/main/docs/PRD.md)
- [历史 V5.1 发布说明](docs/release-v5.1.md)
- [历史 V5 发布说明](docs/release-v5.md)

在线原型由 `main` 分支自动部署。当前代码在 V5.1 基础上继续更新，package 版本仍为 `5.1.0`；当前功能以 PRD 和 `main` 分支为准，历史 Release 说明保留当时的发布内容，本次未新增 Release。

## 2026-12-04 功能更新

- 智能助手研发端与用户对话端合并为一个“智能助手”入口，用户权限管理中分别控制两端访问及菜单权限。
- 两端操作日志统一展示，支持所属端筛选，详情与 CSV 导出保留所属端。
- 多模态官方资源管理移除设计图库，保留生图模型、工作流模型、AI图片管理，并新增分类管理 Tab。
- AI图片支持新建上传，填写标题、分类、描述，选择图片并预览，保存后进入资源列表。
- 分类支持新增、编辑、重名校验；改名同步已有资源及分类选项。

## 本地运行

安装 Node.js 后双击 `start_admin.cmd`，访问 <http://127.0.0.1:8769/>。首次运行会安装依赖。也可手动运行：

```shell
npm ci
npm run dev
```

构建静态网页：

```shell
npm run build
```

构建结果输出到 `dist/`。

## 原型边界

用户与权限配置、图片上传、分类编辑均保存在当前页面会话内，切换菜单或产品可保留，刷新后恢复示例数据。未接入真实登录、后端权限鉴权或永久文件存储；日志为示例数据，不自动记录页面操作。详细边界见 [PRD 第9节](docs/PRD.md)。
