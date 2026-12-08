import { flushPromises } from "@vue/test-utils";
import { mountComponent, mockDefaultStyles } from "../helpers/mount";

describe("VueDragResizeRotate 组件约定", () => {
  let wrapper;

  beforeEach(() => {
    mockDefaultStyles();
  });

  afterEach(() => {
    wrapper && wrapper.unmount();
    wrapper = null;
    vi.restoreAllMocks();
  });

  describe("基础渲染", () => {
    it("挂载后应用默认类名、尺寸与 transform", async () => {
      wrapper = mountComponent();
      await wrapper.vm.$nextTick();
      const el = wrapper.element;
      expect(el.classList.contains("vue-drag-resize-rotate")).toBe(true);
      expect(el.classList.contains("draggable")).toBe(true);
      expect(el.classList.contains("resizable")).toBe(true);
      expect(el.classList.contains("rotatable")).toBe(false);
      expect(el.style.width).toBe("200px");
      expect(el.style.height).toBe("200px");
      expect(wrapper.vm.style.transform).toBe("translate(0px, 0px) rotate(0deg)");
    });

    it("x / y / r / z 会反映到样式上", () => {
      wrapper = mountComponent({ x: 10, y: 20, r: 45, z: 3 });
      expect(wrapper.element.style.transform).toBe("translate(10px, 20px) rotate(45deg)");
      expect(wrapper.element.style.zIndex).toBe("3");
    });

    it("active 为 true 时带 active 类名", () => {
      wrapper = mountComponent({ active: true });
      expect(wrapper.element.classList.contains("active")).toBe(true);
    });

    it("关闭 draggable / resizable 后对应类名消失", () => {
      wrapper = mountComponent({ draggable: false, resizable: false });
      expect(wrapper.element.classList.contains("draggable")).toBe(false);
      expect(wrapper.element.classList.contains("resizable")).toBe(false);
    });

    it("支持默认插槽与具名手柄插槽", () => {
      wrapper = mountComponent(
        {},
        {
          slots: {
            default: '<p class="content">hello</p>',
            tl: '<i class="custom-tl"></i>'
          }
        }
      );
      expect(wrapper.find(".content").text()).toBe("hello");
      expect(wrapper.find(".custom-tl").exists()).toBe(true);
    });
  });

  describe("手柄", () => {
    it("默认渲染 9 个手柄（含旋转手柄）", () => {
      wrapper = mountComponent();
      expect(wrapper.findAll(".handle")).toHaveLength(9);
      expect(wrapper.find(".handle-rot").exists()).toBe(true);
    });

    it("未开启缩放且未开启旋转时不渲染手柄", () => {
      wrapper = mountComponent({ resizable: false, rotatable: false });
      expect(wrapper.findAll(".handle")).toHaveLength(0);
    });

    it("未开启旋转时旋转手柄隐藏", () => {
      wrapper = mountComponent({ active: true, rotatable: false });
      expect(wrapper.find(".handle-rot").attributes("style")).toContain("display: none");
    });

    it("开启旋转但关闭缩放时只显示旋转手柄", () => {
      wrapper = mountComponent({ active: true, resizable: false, rotatable: true });
      expect(wrapper.find(".handle-rot").attributes("style")).not.toContain("display: none");
      expect(wrapper.find(".handle-tl").attributes("style")).toContain("display: none");
    });

    it("手柄的鼠标样式会随旋转角度切换", () => {
      wrapper = mountComponent({ r: 0 });
      expect(wrapper.vm.handleStyle("tr").cursor).toBe("ne-resize");

      wrapper.vm.rotate = 90;
      expect(wrapper.vm.handleStyle("tr").cursor).toBe("se-resize");

      wrapper.vm.rotate = 180;
      expect(wrapper.vm.handleStyle("tr").cursor).toBe("sw-resize");
    });
  });

  describe("宽度与高度", () => {
    it('w / h 为 "auto" 时使用 auto', () => {
      wrapper = mountComponent({ w: "auto", h: "auto" });
      expect(wrapper.element.style.width).toBe("auto");
      expect(wrapper.element.style.height).toBe("auto");
    });

    it("外部修改 w / h 会更新宽高", async () => {
      wrapper = mountComponent();
      await wrapper.setProps({ w: 300, h: 150 });
      expect(wrapper.vm.width).toBe(300);
      expect(wrapper.vm.height).toBe(150);
    });

    it("minWidth / maxWidth 会修正当前宽度", async () => {
      wrapper = mountComponent();
      await wrapper.setProps({ minWidth: 300 });
      expect(wrapper.vm.width).toBe(300);
      await wrapper.setProps({ maxWidth: 120 });
      expect(wrapper.vm.width).toBe(120);
    });
  });

  describe("位置与角度", () => {
    it("外部修改 x / y 会更新位置", async () => {
      wrapper = mountComponent();
      await wrapper.setProps({ x: 30 });
      expect(wrapper.vm.left).toBe(30);
      await wrapper.setProps({ y: 40 });
      expect(wrapper.vm.top).toBe(40);
    });

    it("外部修改 r 会更新角度并归一化", async () => {
      wrapper = mountComponent();
      await wrapper.setProps({ r: 45 });
      expect(wrapper.vm.rotate).toBe(45);
      await wrapper.setProps({ r: 405 });
      expect(wrapper.vm.rotate).toBe(45);
    });

    it("外部修改 z 会更新 zIndex", async () => {
      wrapper = mountComponent();
      await wrapper.setProps({ z: 10 });
      expect(wrapper.vm.zIndex).toBe(10);
    });

    it("外部坐标按逻辑像素对齐网格，不受 scaleRatio 影响", async () => {
      wrapper = mountComponent({ scaleRatio: 2, grid: [20, 20] });

      await wrapper.setProps({ x: 30 });
      expect(wrapper.vm.left).toBe(40);

      await wrapper.setProps({ y: 30 });
      expect(wrapper.vm.top).toBe(40);

      await wrapper.setProps({ w: 30 });
      expect(wrapper.vm.width).toBe(40);

      await wrapper.setProps({ h: 30 });
      expect(wrapper.vm.height).toBe(40);
    });
  });

  describe("纵横比", () => {
    it("lockAspectRatio 启动时按初始宽高计算比例", () => {
      wrapper = mountComponent({ w: 200, h: 100, lockAspectRatio: true });
      expect(wrapper.vm.aspectFactor).toBe(2);
    });

    it("outsideAspectRatio 优先作为纵横比", () => {
      wrapper = mountComponent({ w: 200, h: 100, outsideAspectRatio: 1.5 });
      expect(wrapper.vm.aspectFactor).toBe(1.5);
    });
  });

  describe("事件声明", () => {
    it("声明的 emits 与 README 一致", () => {
      wrapper = mountComponent();
      expect(wrapper.vm.$options.emits).toEqual(
        expect.arrayContaining([
          "update:active",
          "rotating",
          "dragging",
          "resizing",
          "refLineParams",
          "resizestop",
          "dragstop",
          "rotatestop",
          "activated",
          "deactivated"
        ])
      );
    });
  });

  describe("挂载行为", () => {
    it("默认禁用元素原生拖拽", () => {
      wrapper = mountComponent();
      const event = new Event("dragstart", { cancelable: true });
      wrapper.element.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    });

    it("enableNativeDrag 为 true 时不拦截原生拖拽", () => {
      wrapper = mountComponent({ enableNativeDrag: true });
      const event = new Event("dragstart", { cancelable: true });
      wrapper.element.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });

    it("卸载后触发 resize 不会报错", async () => {
      wrapper = mountComponent({ parent: true });
      wrapper.unmount();
      wrapper = null;
      expect(() => window.dispatchEvent(new Event("resize"))).not.toThrow();
      await flushPromises();
    });
  });
});
