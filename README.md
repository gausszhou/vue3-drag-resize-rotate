# vue3-drag-resize-rotate

[English](./README.en.md) | 简体中文

[![Software License](https://img.shields.io/badge/license-MIT-brightgreen.svg?style=flat-square)](LICENSE) [![Npm Package](https://img.shields.io/npm/v/@gausszhou/vue3-drag-resize-rotate.svg)](https://www.npmjs.com/package/@gausszhou/vue3-drag-resize-rotate) [![CI](https://github.com/gausszhou/vue3-drag-resize-rotate/actions/workflows/ci.yml/badge.svg)](https://github.com/gausszhou/vue3-drag-resize-rotate/actions/workflows/ci.yml)

一个基于 Vue 3 的元素**拖拽、缩放、旋转**组件。支持网格对齐、父容器限制、纵横比锁定、冲突检测、元素吸附与参考线，并同时兼容鼠标和触摸操作。

项目规划见 [ROADMAP.md](./ROADMAP.md)，变更记录见 [CHANGELOG.md](./CHANGELOG.md)。

## 在线演示

[https://gausszhou.github.io/vue3-drag-resize-rotate](https://gausszhou.github.io/vue3-drag-resize-rotate)

## 特性

- 拖拽、缩放、旋转，均可独立开关
- 8 个缩放手柄 + 1 个旋转手柄，支持插槽自定义
- 手柄鼠标样式随旋转角度自动切换
- 网格对齐、父容器约束、最小 / 最大尺寸限制
- 锁定纵横比，支持外部传入纵横比
- 元素冲突检测、元素吸附、对齐参考线
- 支持缩放容器（`scaleRatio`）、鼠标与触摸事件

## 安装

```bash
npm install @gausszhou/vue3-drag-resize-rotate
# 或
pnpm add @gausszhou/vue3-drag-resize-rotate
# 或
yarn add @gausszhou/vue3-drag-resize-rotate
```

## 快速开始

全局注册：

```js
import { createApp } from "vue";
import VueDragResizeRotate from "@gausszhou/vue3-drag-resize-rotate";
import "@gausszhou/vue3-drag-resize-rotate/lib/bundle.esm.css";

const app = createApp(App);

// 方式一：注册插件
app.use(VueDragResizeRotate);

// 方式二：注册组件
// app.component(VueDragResizeRotate.name, VueDragResizeRotate);

app.mount("#app");
```

基础用法：

```vue
<template>
  <VueDragResizeRotate
    :x="100"
    :y="100"
    :w="200"
    :h="200"
    :r="0"
    :draggable="true"
    :resizable="true"
    :rotatable="true"
    @dragging="onDragging"
    @resizing="onResizing"
    @rotating="onRotating"
  >
    <div>拖拽、缩放或旋转我</div>
  </VueDragResizeRotate>
</template>

<script setup>
function onDragging(left, top) {
  console.log("dragging", left, top);
}

function onResizing(left, top, width, height) {
  console.log("resizing", left, top, width, height);
}

function onRotating(angle) {
  console.log("rotating", angle);
}
</script>
```

## Props

### 基础

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `draggable` | `Boolean` | `true` | 是否允许拖拽 |
| `resizable` | `Boolean` | `true` | 是否允许缩放 |
| `rotatable` | `Boolean` | `false` | 是否允许旋转 |
| `active` | `Boolean` | `false` | 是否处于激活状态 |
| `preventDeactivation` | `Boolean` | `false` | 点击外部时是否阻止失活 |
| `enableNativeDrag` | `Boolean` | `false` | 是否允许内部元素原生拖拽（如 `img`） |
| `disableUserSelect` | `Boolean` | `true` | 拖拽时是否禁用文本选择 |
| `axis` | `String` | `"both"` | 限制拖拽方向：`x` / `y` / `both` |
| `dragHandle` | `String` | `null` | 仅允许在该 CSS 选择器内拖拽 |
| `dragCancel` | `String` | `null` | 禁止在该 CSS 选择器内拖拽 |

### 位置与尺寸

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `x` | `String \| Number` | `0` | 左侧位置 |
| `y` | `String \| Number` | `0` | 顶部位置 |
| `w` | `String \| Number` | `200` | 宽度，支持 `"auto"` |
| `h` | `String \| Number` | `200` | 高度，支持 `"auto"` |
| `z` | `String \| Number` | `"auto"` | z-index |
| `r` | `String \| Number` | `0` | 旋转角度 |
| `minWidth` | `Number` | `0` | 最小宽度 |
| `minHeight` | `Number` | `0` | 最小高度 |
| `maxWidth` | `Number` | `Infinity` | 最大宽度 |
| `maxHeight` | `Number` | `Infinity` | 最大高度 |
| `parent` | `Boolean \| String` | `false` | 限制在父容器内：`true` 表示父元素，字符串表示选择器 |
| `scaleRatio` | `Number` | `1` | 容器缩放比例，用于换算鼠标位移 |

### 对齐与吸附

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `grid` | `Array` | `[1, 1]` | 网格步长 `[x, y]` |
| `isConflictCheck` | `Boolean` | `false` | 是否开启元素冲突检测 |
| `snap` | `Boolean` | `false` | 是否开启元素吸附 |
| `snapBorder` | `Boolean` | `false` | 是否吸附到容器边界 |
| `snapTolerance` | `Number` | `5` | 吸附距离阈值（px） |

### 纵横比

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `lockAspectRatio` | `Boolean` | `false` | 是否锁定宽高比 |
| `outsideAspectRatio` | `Number \| String` | `0` | 外部传入的纵横比 `w / h` |

### 手柄

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `handles` | `Array` | `["tl","tm","tr","mr","br","bm","bl","ml","rot"]` | 显示哪些手柄 |
| `handleInfo` | `Object` | `{ size: 8, offset: -4, switch: true }` | 手柄尺寸、偏移与开关 |

### 样式类名

| 属性 | 类型 | 默认值 |
| --- | --- | --- |
| `className` | `String` | `"vue-drag-resize-rotate"` |
| `classNameDraggable` | `String` | `"draggable"` |
| `classNameResizable` | `String` | `"resizable"` |
| `classNameRotatable` | `String` | `"rotatable"` |
| `classNameDragging` | `String` | `"dragging"` |
| `classNameResizing` | `String` | `"resizing"` |
| `classNameRotating` | `String` | `"rotating"` |
| `classNameActive` | `String` | `"active"` |
| `classNameHandle` | `String` | `"handle"` |

## 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `dragging` | `(left, top)` | 拖拽中 |
| `dragstop` | `(left, top)` | 拖拽结束 |
| `resizing` | `(left, top, width, height)` | 缩放中 |
| `resizestop` | `(left, top, width, height)` | 缩放结束 |
| `rotating` | `(angle)` | 旋转中 |
| `rotatestop` | `(angle)` | 旋转结束 |
| `activated` | - | 组件被激活 |
| `deactivated` | - | 组件失活 |
| `refLineParams` | `(refLine)` | 对齐参考线变化 |
| `update:active` | `(active)` | 激活状态变化，可用于 `v-model:active` |

## 回调

| 属性 | 参数 | 说明 |
| --- | --- | --- |
| `onDragStart` | `(event)` | 拖拽开始前调用，返回 `false` 可阻止拖拽 |
| `onDrag` | `(left, top)` | 拖拽过程中调用，返回 `false` 可忽略本次移动 |
| `onResizeStart` | `(handle, event)` | 缩放 / 旋转开始前调用，返回 `false` 可阻止 |
| `onRotateStart` | `(handle, event)` | 旋转开始前调用，返回 `false` 可阻止 |

## 插槽

| 名称 | 说明 |
| --- | --- |
| `default` | 组件内容 |
| `tl` / `tm` / `tr` | 上排手柄 |
| `mr` | 右手柄 |
| `br` / `bm` / `bl` | 下排手柄 |
| `ml` | 左手柄 |
| `rot` | 旋转手柄 |

```vue
<VueDragResizeRotate>
  <template #tl><span class="my-handle"></span></template>
  <template #rot><span class="my-rotate-handle"></span></template>
</VueDragResizeRotate>
```

## 使用示例

更多示例（网格对齐、父级限制、纵横比、吸附、事件等）见在线演示及 `src/views` 目录：

- 基础用法：`src/views/basic`
- 网格对齐：`src/views/grid`
- 父级限制：`src/views/parent`
- 纵横比：`src/views/aspect`
- 事件：`src/views/events`
- 高级：`src/views/advanced`

## 开发

要求 Node.js >= 20.19，包管理器使用 pnpm。

```bash
# 安装依赖
# node-sass@4 不支持较新的 Node，安装时建议跳过原生构建脚本
pnpm install --ignore-scripts

# 本地演示
pnpm dev

# 构建演示站点
pnpm build

# 构建发布用 ESM 产物（lib/bundle.esm.js）
pnpm build:esm

# 运行测试
pnpm test
pnpm test:watch
pnpm test:coverage
```

CI 使用 GitHub Actions，在 Node 22 / 24 下运行测试。

## 许可证

[MIT](./LICENSE)

## 致谢

感谢 `gogocode` 提供的代码转换服务。
