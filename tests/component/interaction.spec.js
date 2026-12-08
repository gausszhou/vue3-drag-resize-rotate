import { flushPromises } from "@vue/test-utils";
import { mountComponent, mockDefaultStyles, sizeOf } from "../helpers/mount";
import { rotatedPoint } from "@/components/vue-drag-resize-rotate/utils/fns";

function getRotatedCorner(vm, which) {
  const centerX = vm.left + vm.width / 2;
  const centerY = vm.top + vm.height / 2;
  const corners = {
    tl: [vm.left, vm.top],
    tr: [vm.left + vm.width, vm.top],
    br: [vm.left + vm.width, vm.top + vm.height],
    bl: [vm.left, vm.top + vm.height]
  };
  const [x, y] = corners[which];
  return rotatedPoint(centerX, centerY, x, y, vm.rotate);
}

function mousedownOnElement(wrapper, pageX = 100, pageY = 100, target) {
  wrapper.vm.elementMouseDown({
    type: "mousedown",
    target: target || wrapper.element,
    pageX,
    pageY,
    which: 1
  });
}

function moveTo(wrapper, pageX, pageY) {
  wrapper.vm.move({ type: "mousemove", pageX, pageY, clientX: pageX, clientY: pageY });
}

describe("VueDragResizeRotate 交互行为", () => {
  let wrapper;

  beforeEach(() => {
    mockDefaultStyles();
  });

  afterEach(() => {
    wrapper && wrapper.unmount();
    wrapper = null;
    vi.restoreAllMocks();
  });

  describe("拖拽", () => {
    it("按下后进入拖拽状态并跟随鼠标移动", async () => {
      wrapper = mountComponent();
      mousedownOnElement(wrapper, 100, 100);
      expect(wrapper.vm.dragging).toBe(true);

      moveTo(wrapper, 80, 70);
      await flushPromises();

      expect(wrapper.vm.left).toBe(-20);
      expect(wrapper.vm.top).toBe(-30);
      expect(wrapper.emitted("dragging").at(-1)).toEqual([-20, -30]);
    });

    it("松手后派发 dragstop 并结束拖拽", async () => {
      wrapper = mountComponent();
      mousedownOnElement(wrapper, 100, 100);
      moveTo(wrapper, 80, 70);
      await flushPromises();

      await wrapper.vm.handleUp({ type: "mouseup", pageX: 80, pageY: 70 });

      expect(wrapper.vm.dragging).toBe(false);
      expect(wrapper.emitted("dragstop").at(-1)).toEqual([-20, -30]);
    });

    it("axis=x 时只改变水平位置", async () => {
      wrapper = mountComponent({ axis: "x" });
      mousedownOnElement(wrapper, 100, 100);
      moveTo(wrapper, 80, 0);
      await flushPromises();

      expect(wrapper.vm.left).toBe(-20);
      expect(wrapper.vm.top).toBe(0);
    });

    it("axis=y 时只改变垂直位置", async () => {
      wrapper = mountComponent({ axis: "y" });
      mousedownOnElement(wrapper, 100, 100);
      moveTo(wrapper, 0, 80);
      await flushPromises();

      expect(wrapper.vm.left).toBe(0);
      expect(wrapper.vm.top).toBe(-20);
    });

    it("grid 会对拖拽位移做对齐", async () => {
      wrapper = mountComponent({ grid: [20, 20] });
      mousedownOnElement(wrapper, 100, 100);
      // 鼠标移动 11px，对齐到 20px 网格
      moveTo(wrapper, 89, 100);
      await flushPromises();
      expect(wrapper.vm.left).toBe(-20);

      // 鼠标移动 9px，对齐到 0
      moveTo(wrapper, 91, 100);
      await flushPromises();
      expect(wrapper.vm.left).toBe(0);
    });

    it("scaleRatio 会换算拖拽位移", async () => {
      wrapper = mountComponent({ scaleRatio: 2 });
      mousedownOnElement(wrapper, 100, 100);
      moveTo(wrapper, 60, 100);
      await flushPromises();
      // 鼠标移动 40px，在 2 倍缩放下逻辑位移为 20px
      expect(wrapper.vm.left).toBe(-20);
    });

    it("parent 为 true 时不允许拖出容器", async () => {
      mockDefaultStyles(400, 300);
      wrapper = mountComponent({ parent: true, w: 100, h: 100 });
      sizeOf(wrapper.vm.$el.parentNode, 400, 300);

      mousedownOnElement(wrapper, 100, 100);
      moveTo(wrapper, 700, 100);
      await flushPromises();

      expect(wrapper.vm.left).toBe(300);
    });

    it("onDragStart 返回 false 时阻止拖拽", () => {
      wrapper = mountComponent({ onDragStart: () => false });
      mousedownOnElement(wrapper);
      expect(wrapper.vm.dragging).toBe(false);
    });

    it("onDrag 返回 false 时忽略本次移动", async () => {
      wrapper = mountComponent({ onDrag: () => false });
      mousedownOnElement(wrapper, 100, 100);
      moveTo(wrapper, 80, 80);
      await flushPromises();
      expect(wrapper.vm.left).toBe(0);
      expect(wrapper.vm.top).toBe(0);
    });

    it("dragHandle 只允许在指定区域内拖拽", () => {
      wrapper = mountComponent({ dragHandle: ".drag-area" });
      const child = document.createElement("div");
      child.className = "drag-area";
      wrapper.element.appendChild(child);

      mousedownOnElement(wrapper, 0, 0, child);
      expect(wrapper.vm.dragging).toBe(true);
    });

    it("dragHandle 不匹配时不允许拖拽", () => {
      wrapper = mountComponent({ dragHandle: ".drag-area" });
      const child = document.createElement("div");
      child.className = "other";
      wrapper.element.appendChild(child);

      mousedownOnElement(wrapper, 0, 0, child);
      expect(wrapper.vm.dragging).toBe(false);
    });

    it("dragCancel 匹配时禁止拖拽", () => {
      wrapper = mountComponent({ dragCancel: ".no-drag" });
      const child = document.createElement("div");
      child.className = "no-drag";
      wrapper.element.appendChild(child);

      mousedownOnElement(wrapper, 0, 0, child);
      expect(wrapper.vm.dragging).toBe(false);
    });
  });

  describe("缩放", () => {
    it("拖动右下角手柄改变宽高并派发 resizing", () => {
      wrapper = mountComponent({ w: 200, h: 200 });
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("br", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      expect(wrapper.vm.resizing).toBe(true);

      moveTo(wrapper, 250, 250);

      expect(wrapper.vm.width).toBe(250);
      expect(wrapper.vm.height).toBe(250);
      expect(wrapper.vm.left).toBe(0);
      expect(wrapper.vm.top).toBe(0);
      expect(wrapper.emitted("resizing").at(-1)).toEqual([0, 0, 250, 250]);
    });

    it("松手后派发 resizestop 并结束缩放", async () => {
      wrapper = mountComponent({ w: 200, h: 200 });
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("br", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      moveTo(wrapper, 250, 250);
      await wrapper.vm.handleUp({ type: "mouseup", pageX: 250, pageY: 250 });

      expect(wrapper.vm.resizing).toBe(false);
      expect(wrapper.emitted("resizestop").at(-1)).toEqual([0, 0, 250, 250]);
    });

    it("拖动左上角手柄时保持右下角固定", () => {
      wrapper = mountComponent({ w: 200, h: 200 });
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("tl", { type: "mousedown", pageX: 0, pageY: 0, which: 1 });
      moveTo(wrapper, 50, 50);

      expect(wrapper.vm.width).toBe(150);
      expect(wrapper.vm.height).toBe(150);
      expect(wrapper.vm.left).toBe(50);
      expect(wrapper.vm.top).toBe(50);
    });

    it("maxWidth / maxHeight 会限制缩放尺寸", () => {
      wrapper = mountComponent({ w: 200, h: 200, maxWidth: 240, maxHeight: 220 });
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("br", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      moveTo(wrapper, 400, 400);

      expect(wrapper.vm.width).toBe(240);
      expect(wrapper.vm.height).toBe(220);
    });

    it("lockAspectRatio 会保持纵横比", () => {
      wrapper = mountComponent({ w: 200, h: 100, lockAspectRatio: true });
      sizeOf(wrapper.element, 200, 100, 0, 0);

      wrapper.vm.handleDown("br", { type: "mousedown", pageX: 200, pageY: 100, which: 1 });
      moveTo(wrapper, 300, 200);

      expect(wrapper.vm.width).toBe(300);
      expect(wrapper.vm.height).toBe(150);
    });

    it("onResizeStart 返回 false 时阻止缩放", () => {
      wrapper = mountComponent({ onResizeStart: () => false });
      sizeOf(wrapper.element, 200, 200, 0, 0);
      const result = wrapper.vm.handleDown("br", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      expect(result).toBe(false);
      expect(wrapper.vm.resizing).toBe(false);
    });

    it("缩小越过固定角点时保持位置不变（#44）", () => {
      wrapper = mountComponent({ w: 200, h: 200, minWidth: 50, minHeight: 50 });
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("br", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      moveTo(wrapper, -100, -100);

      expect(wrapper.vm.left).toBe(0);
      expect(wrapper.vm.top).toBe(0);
      expect(wrapper.vm.width).toBe(50);
      expect(wrapper.vm.height).toBe(50);
    });

    it("从左上角反向缩小越过右下角时保持右下角固定（#44）", () => {
      wrapper = mountComponent({ w: 200, h: 200, minWidth: 50, minHeight: 50 });
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("tl", { type: "mousedown", pageX: 0, pageY: 0, which: 1 });
      moveTo(wrapper, 300, 300);

      expect(wrapper.vm.left).toBe(150);
      expect(wrapper.vm.top).toBe(150);
      expect(wrapper.vm.width).toBe(50);
      expect(wrapper.vm.height).toBe(50);
    });

    it("页面滚动后父容器内 resize 仍能继续放大（#40）", () => {
      const originalPageYOffset = window.pageYOffset;
      Object.defineProperty(window, "pageYOffset", {
        configurable: true,
        get: () => 100
      });
      try {
        mockDefaultStyles(300, 300);
        wrapper = mountComponent({ parent: true, w: 100, h: 100 });
        // 页面滚动 100px 后，父容器在视口中的位置是 -100
        sizeOf(wrapper.vm.$el.parentNode, 300, 300, 0, -100);

        wrapper.vm.handleDown("br", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
        expect(wrapper.vm.parentY).toBe(0);

        // 鼠标文档坐标 350，最多应被父容器底部 300 限制
        moveTo(wrapper, 250, 350);
        expect(wrapper.vm.height).toBe(200);
      } finally {
        Object.defineProperty(window, "pageYOffset", {
          configurable: true,
          get: () => originalPageYOffset
        });
      }
    });

    it('w/h 为 "auto" 时 resize 后应用实际像素尺寸（#42）', async () => {
      wrapper = mountComponent({ w: "auto", h: "auto" });
      await wrapper.vm.$nextTick();
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("br", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      moveTo(wrapper, 250, 250);
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.width).toBe(250);
      expect(wrapper.vm.height).toBe(250);
      expect(wrapper.element.style.width).toBe("250px");
      expect(wrapper.element.style.height).toBe("250px");
    });

    describe("旋转 + 纵横比（#25）", () => {
      const cases = [
        { handle: "br", fixed: "tl", du: 1, dv: 1 },
        { handle: "tr", fixed: "bl", du: 1, dv: -1 },
        { handle: "bl", fixed: "tr", du: -1, dv: 1 },
        { handle: "tl", fixed: "br", du: -1, dv: -1 }
      ];

      cases.forEach(({ handle, fixed, du, dv }) => {
        it(`${handle} 在多个角度下保持 ${fixed} 角固定且比例不变`, () => {
          [0, 30, 45, 90].forEach(angle => {
            const local = mountComponent({ w: 200, h: 100, r: angle, lockAspectRatio: true });
            try {
              sizeOf(local.element, 200, 100, 0, 0);
              const rad = (angle * Math.PI) / 180;
              const u = { x: Math.cos(rad), y: Math.sin(rad) };
              const v = { x: -Math.sin(rad), y: Math.cos(rad) };
              const start = getRotatedCorner(local.vm, handle);
              local.vm.handleDown(handle, {
                type: "mousedown",
                pageX: start.x,
                pageY: start.y,
                which: 1
              });
              const before = getRotatedCorner(local.vm, fixed);
              local.vm.move({
                type: "mousemove",
                pageX: start.x + du * 40 * u.x + dv * 20 * v.x,
                pageY: start.y + du * 40 * u.y + dv * 20 * v.y
              });
              const after = getRotatedCorner(local.vm, fixed);

              expect(after.x).toBeCloseTo(before.x, 4);
              expect(after.y).toBeCloseTo(before.y, 4);
              expect(local.vm.width / local.vm.height).toBeCloseTo(2, 4);
            } finally {
              local.unmount();
            }
          });
        });
      });
    });
  });

  describe("旋转", () => {
    it("拖动旋转手柄会计算角度并派发 rotating", async () => {
      wrapper = mountComponent({ rotatable: true, w: 200, h: 200 });
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("rot", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      expect(wrapper.vm.rotating).toBe(true);

      // 鼠标位于中心正右方，旋转 90 度
      moveTo(wrapper, 200, 100);
      expect(wrapper.vm.rotate).toBe(90);
      expect(wrapper.emitted("rotating").at(-1)).toEqual([90]);

      // 鼠标位于中心正下方，旋转 180 度
      moveTo(wrapper, 100, 200);
      expect(wrapper.vm.rotate).toBe(180);
    });

    it("松手后派发 rotatestop", async () => {
      wrapper = mountComponent({ rotatable: true, w: 200, h: 200 });
      sizeOf(wrapper.element, 200, 200, 0, 0);

      wrapper.vm.handleDown("rot", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      moveTo(wrapper, 200, 100);
      await wrapper.vm.handleUp({ type: "mouseup", pageX: 200, pageY: 100 });

      expect(wrapper.vm.rotating).toBe(false);
      expect(wrapper.emitted("rotatestop").at(-1)).toEqual([90]);
    });

    it("onRotateStart 返回 false 时阻止旋转", () => {
      wrapper = mountComponent({ rotatable: true, onRotateStart: () => false });
      sizeOf(wrapper.element, 200, 200, 0, 0);
      wrapper.vm.handleDown("rot", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      expect(wrapper.vm.rotating).toBe(false);
    });

    it("onResizeStart 返回 false 时仍可阻止旋转（向后兼容）", () => {
      wrapper = mountComponent({ rotatable: true, onResizeStart: () => false });
      sizeOf(wrapper.element, 200, 200, 0, 0);
      wrapper.vm.handleDown("rot", { type: "mousedown", pageX: 200, pageY: 200, which: 1 });
      expect(wrapper.vm.rotating).toBe(false);
    });
  });

  describe("激活与失活", () => {
    it("按下时激活并派发 activated / update:active", () => {
      wrapper = mountComponent();
      mousedownOnElement(wrapper);
      expect(wrapper.vm.enabled).toBe(true);
      expect(wrapper.emitted("activated")).toHaveLength(1);
      expect(wrapper.emitted("update:active").at(-1)).toEqual([true]);
    });

    it("点击外部时失活并派发 deactivated / update:active", () => {
      wrapper = mountComponent();
      mousedownOnElement(wrapper);
      wrapper.vm.deselect({ target: document.body });
      expect(wrapper.vm.enabled).toBe(false);
      expect(wrapper.emitted("deactivated")).toHaveLength(1);
      expect(wrapper.emitted("update:active").at(-1)).toEqual([false]);
    });

    it("preventDeactivation 为 true 时点击外部不会失活", () => {
      wrapper = mountComponent({ preventDeactivation: true });
      mousedownOnElement(wrapper);
      wrapper.vm.deselect({ target: document.body });
      expect(wrapper.vm.enabled).toBe(true);
      expect(wrapper.emitted("deactivated")).toBeUndefined();
    });

    it("外部 active 变化会同步 enabled 状态", async () => {
      wrapper = mountComponent({ active: false });
      await wrapper.setProps({ active: true });
      expect(wrapper.vm.enabled).toBe(true);
      expect(wrapper.emitted("activated")).toHaveLength(1);

      await wrapper.setProps({ active: false });
      expect(wrapper.vm.enabled).toBe(false);
      expect(wrapper.emitted("deactivated")).toHaveLength(1);
    });
  });

  describe("坐标获取", () => {
    it("鼠标事件使用 pageX / pageY", () => {
      wrapper = mountComponent();
      expect(wrapper.vm.getMouseCoordinate({ type: "mousemove", pageX: 12, pageY: 34 })).toEqual({
        x: 12,
        y: 34
      });
    });

    it("触摸事件使用 changedTouches 的 clientX / clientY", () => {
      wrapper = mountComponent();
      expect(
        wrapper.vm.getMouseCoordinate({
          type: "touchmove",
          changedTouches: [{ clientX: 56, clientY: 78 }]
        })
      ).toEqual({ x: 56, y: 78 });
    });
  });

  describe("触摸激活（#35）", () => {
    function touchEvent(type, x, y, target) {
      const point = { pageX: x, pageY: y, clientX: x, clientY: y };
      return {
        type,
        target,
        which: 1,
        touches: type === "touchend" ? [] : [point],
        changedTouches: [point]
      };
    }

    it("触摸点击时不在 touchstart 改变 DOM，click 之后再激活", async () => {
      wrapper = mountComponent();
      const inner = document.createElement("button");
      const clickSpy = vi.fn();
      inner.addEventListener("click", clickSpy);
      wrapper.element.appendChild(inner);

      wrapper.vm.elementTouchDown(touchEvent("touchstart", 10, 10, inner));

      // 关键：touchstart 阶段不能激活，否则 iOS 会丢弃随后的 click
      expect(wrapper.vm.enabled).toBe(false);
      expect(wrapper.vm.dragging).toBe(false);
      expect(wrapper.vm.pendingTouchActivate).toBe(true);

      await wrapper.vm.handleUp(touchEvent("touchend", 10, 10));
      inner.dispatchEvent(new MouseEvent("click", { bubbles: true }));

      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(wrapper.vm.enabled).toBe(false);

      await new Promise(resolve => setTimeout(resolve, 0));
      expect(wrapper.vm.enabled).toBe(true);
      expect(wrapper.emitted("activated")).toHaveLength(1);
    });

    it("触摸移动超过阈值后才激活并开始拖拽", async () => {
      wrapper = mountComponent();
      wrapper.vm.elementTouchDown(touchEvent("touchstart", 100, 100, wrapper.element));
      expect(wrapper.vm.enabled).toBe(false);
      expect(wrapper.vm.dragging).toBe(false);

      wrapper.vm.move(touchEvent("touchmove", 80, 70));
      await flushPromises();

      expect(wrapper.vm.enabled).toBe(true);
      expect(wrapper.vm.dragging).toBe(true);
      expect(wrapper.vm.left).toBe(-20);
      expect(wrapper.vm.top).toBe(-30);

      await wrapper.vm.handleUp(touchEvent("touchend", 80, 70));
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(wrapper.emitted("activated")).toHaveLength(1);
    });

    it("微小移动不会开始拖拽，仍按点击处理", () => {
      wrapper = mountComponent();
      wrapper.vm.elementTouchDown(touchEvent("touchstart", 100, 100, wrapper.element));
      wrapper.vm.move(touchEvent("touchmove", 102, 101));

      expect(wrapper.vm.touchMoved).toBe(false);
      expect(wrapper.vm.dragging).toBe(false);
      expect(wrapper.vm.enabled).toBe(false);
    });
  });
});
