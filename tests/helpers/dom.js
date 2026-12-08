/**
 * jsdom 不做真实布局，getBoundingClientRect / offsetWidth 都是 0。
 * 这里提供统一的 mock 工具，方便组件测试拿到确定的尺寸。
 */

export function mockRect(el, { width = 200, height = 200, x = 0, y = 0 } = {}) {
  el.getBoundingClientRect = () => ({
    width,
    height,
    top: y,
    left: x,
    right: x + width,
    bottom: y + height,
    x,
    y,
    toJSON() {
      return this;
    }
  });
  Object.defineProperty(el, "offsetWidth", {
    configurable: true,
    get: () => width
  });
  Object.defineProperty(el, "offsetHeight", {
    configurable: true,
    get: () => height
  });
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
  return el;
}

/**
 * jsdom 的 getComputedStyle 返回空字符串，组件 mounted 时会用它计算宽高。
 * 这里 mock 出一个固定的宽高，避免出现 NaN。
 */
export function mockComputedStyle(width = 200, height = 200) {
  const original = window.getComputedStyle;
  const spy = vi.spyOn(window, "getComputedStyle").mockImplementation(() => ({
    getPropertyValue(prop) {
      if (prop === "width") return `${width}px`;
      if (prop === "height") return `${height}px`;
      return "";
    }
  }));
  return () => {
    spy.mockRestore();
    window.getComputedStyle = original;
  };
}

/**
 * jsdom 里 MouseEvent.pageX 依赖滚动量，直接构造事件对象更可控。
 */
export function mouseEvent(pageX, pageY) {
  return {
    type: "mousemove",
    pageX,
    pageY,
    clientX: pageX,
    clientY: pageY,
    touches: null,
    target: null
  };
}
