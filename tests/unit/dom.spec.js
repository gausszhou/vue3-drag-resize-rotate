import {
  getSize,
  getComputedSize,
  matchesSelectorToParentElements,
  addEvent,
  removeEvent
} from "@/components/vue-drag-resize-rotate/utils/dom";
import { mockRect } from "../helpers/dom";

describe("utils/dom", () => {
  describe("getSize", () => {
    it("取整返回元素宽高", () => {
      const el = document.createElement("div");
      mockRect(el, { width: 123.7, height: 45.2 });
      // mockRect 会覆盖 getBoundingClientRect，这里手动换成小数验证取整
      el.getBoundingClientRect = () => ({ width: 123.7, height: 45.2 });
      expect(getSize(el)).toEqual([123, 45]);
    });
  });

  describe("getComputedSize", () => {
    it("从计算样式中读取宽高", () => {
      const el = document.createElement("div");
      vi.spyOn(window, "getComputedStyle").mockReturnValue({
        getPropertyValue(prop) {
          return prop === "width" ? "321.5px" : "654.5px";
        }
      });
      expect(getComputedSize(el)).toEqual([321.5, 654.5]);
    });
  });

  describe("matchesSelectorToParentElements", () => {
    it("匹配自身", () => {
      const el = document.createElement("div");
      el.className = "target";
      expect(matchesSelectorToParentElements(el, ".target", document.body)).toBe(true);
    });

    it("向上匹配祖先元素", () => {
      const parent = document.createElement("div");
      parent.className = "parent";
      const el = document.createElement("span");
      parent.appendChild(el);
      document.body.appendChild(parent);
      expect(matchesSelectorToParentElements(el, ".parent", document.body)).toBe(true);
    });

    it("遇到 baseNode 停止向上查找", () => {
      const outer = document.createElement("div");
      outer.className = "outer";
      const base = document.createElement("div");
      outer.appendChild(base);
      const el = document.createElement("span");
      base.appendChild(el);
      document.body.appendChild(outer);
      expect(matchesSelectorToParentElements(el, ".outer", base)).toBe(false);
    });

    it("没有任何匹配时返回 false", () => {
      const el = document.createElement("div");
      document.body.appendChild(el);
      expect(matchesSelectorToParentElements(el, ".missing", document.body)).toBe(false);
    });
  });

  describe("addEvent / removeEvent", () => {
    it("绑定后能触发，解绑后不再触发", () => {
      const el = document.createElement("div");
      const handler = vi.fn();
      addEvent(el, "click", handler);
      el.dispatchEvent(new Event("click"));
      expect(handler).toHaveBeenCalledTimes(1);
      removeEvent(el, "click", handler);
      el.dispatchEvent(new Event("click"));
      expect(handler).toHaveBeenCalledTimes(1);
    });

    it("对空元素不报错", () => {
      const handler = vi.fn();
      expect(() => addEvent(null, "click", handler)).not.toThrow();
      expect(() => removeEvent(null, "click", handler)).not.toThrow();
    });
  });
});
