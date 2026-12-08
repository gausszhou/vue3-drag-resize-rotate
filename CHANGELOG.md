# Changelog

本项目的重要变更都会记录在此文件中。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### Added

- 引入 Vitest 测试体系，覆盖工具函数、props、拖拽、缩放、旋转、触摸等场景（91 个用例）
- 新增 GitHub Actions CI，在 Node 22 / 24 下运行测试
- 新增中文 README，原英文文档保留为 `README.en.md`
- 新增 `ROADMAP.md` 项目路线图

### Changed

- 测试框架由 Jest 迁移到 Vitest
- 移除组件 `scoped` 样式，便于使用者覆盖 (#36)
- 补充缺失的开发依赖：`fs-extra`、`glob`、`highlight.js`、`sass`
- 升级 GitHub Actions 依赖到最新大版本

### Fixed

- 修正外部 `x/y/w/h` 网格换算引用未定义的 `this.scale`，统一按逻辑坐标处理
- 旋转手柄现在会正确调用 `onRotateStart` 回调
- 缩小时越过固定角点会导致元素整体位移 (#44)
- 锁定纵横比并旋转后 resize 出现位置偏移 (#25)
- 页面出现滚动条时，父容器内的 resize 被提前限制 (#40, #28)
- `w/h="auto"` 时 resize 计算出的尺寸无法应用 (#42)
- iOS 上非激活状态首次点击无法触发内部元素 click (#35)

## [3.0.2] - 2023-12-28

### Fixed

- 修复最小 / 最大尺寸约束不及时生效的问题
- 初次渲染时增加位置与边界判断 (#18)
- 拖动被限制时仍允许激活组件 (#26)
- 计算移动边界时补充父元素大小检查 (#19)

### Documentation

- 更新文档、示例与 README
- 修正 README 中的导入路径和拼写问题

## [3.0.1] - 2023-03-13

### Changed

- 发布 `3.0.1` 版本

### Documentation

- 更新 README 与演示链接

## [3.0.0-beta.4] - 2022-08-10

### Fixed

- 修复 `app.use` 注册方式

## [3.0.0-beta.3] - 2022-08-10

### Changed

- 重命名构建配置文件
- 更新演示站点 favicon 与跳转链接

### Documentation

- 修正 README 中的在线演示地址

## [3.0.0-beta.2] - 2022-08-10

### Added

- 首个发布版本
- 基于 Vue 3 的拖拽、缩放、旋转基础能力
- 网格对齐、父容器限制、最小 / 最大尺寸
- 纵横比锁定、冲突检测、元素吸附与参考线
- 自定义手柄与插槽
- ESM 产物与演示站点

### Documentation

- 修正 README 中的使用示例

## [0.1.0] - 2022-08-04

### Added

- 项目初始化，完成组件基础结构（未发布）
