import { mount } from "@vue/test-utils";
import VueDragResizeRotate from "@/components/vue-drag-resize-rotate/index.vue";
import { mockRect } from "./dom";

export function mountComponent(props = {}, options = {}) {
  return mount(VueDragResizeRotate, {
    props,
    attachTo: document.body,
    ...options
  });
}

export function mockDefaultStyles(width = 200, height = 200) {
  return vi.spyOn(window, "getComputedStyle").mockImplementation(() => ({
    getPropertyValue(prop) {
      if (prop === "width") return `${width}px`;
      if (prop === "height") return `${height}px`;
      return "";
    }
  }));
}

export function sizeOf(el, width, height, x = 0, y = 0) {
  return mockRect(el, { width, height, x, y });
}
