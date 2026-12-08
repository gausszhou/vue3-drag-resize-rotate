import {
  isFunction,
  snapToGrid,
  computeWidth,
  computeHeight,
  restrictToBounds,
  rotatedPoint,
  getAngle
} from "@/components/vue-drag-resize-rotate/utils/fns";

describe("utils/fns", () => {
  describe("isFunction", () => {
    it("识别普通函数、箭头函数与类方法", () => {
      expect(isFunction(() => {})).toBe(true);
      expect(isFunction(function () {})).toBe(true);
      expect(isFunction(class A {})).toBe(true);
    });

    it("识别非函数", () => {
      expect(isFunction(null)).toBe(false);
      expect(isFunction(undefined)).toBe(false);
      expect(isFunction({})).toBe(false);
      expect(isFunction("function")).toBe(false);
    });
  });

  describe("snapToGrid", () => {
    it("按网格四舍五入到最近的格点", () => {
      expect(snapToGrid([20, 20], 29, 31)).toEqual([20, 40]);
      expect(snapToGrid([20, 20], 10, 10)).toEqual([20, 20]);
      expect(snapToGrid([20, 20], -29, -31)).toEqual([-20, -40]);
    });

    it("处理 x/y 方向不同的网格", () => {
      expect(snapToGrid([20, 40], 31, 59)).toEqual([40, 40]);
      expect(snapToGrid([20, 40], 9, 21)).toEqual([0, 40]);
    });

    it("scale 参数会参与换算", () => {
      // 未缩放时 31 对齐到 20；放大 2 倍后，逻辑坐标减半再对齐
      expect(snapToGrid([20, 20], 31, 31, 2)).toEqual([20, 20]);
      expect(snapToGrid([20, 20], 80, 80, 2)).toEqual([40, 40]);
    });

    it("scale 缺省时按 1 处理", () => {
      expect(snapToGrid([10, 10], 5, 15, undefined)).toEqual([10, 20]);
    });

    it("网格为 0 时会产生 NaN（grid 必须为正数）", () => {
      expect(snapToGrid([0, 0], 123, 456)).toEqual([NaN, NaN]);
    });
  });

  describe("computeWidth / computeHeight", () => {
    it("用父级尺寸减去两侧距离", () => {
      expect(computeWidth(1000, 100, 200)).toBe(700);
      expect(computeHeight(800, 100, 200)).toBe(500);
    });

    it("允许出现负值", () => {
      expect(computeWidth(100, 200, 100)).toBe(-200);
      expect(computeHeight(100, 200, 100)).toBe(-200);
    });
  });

  describe("restrictToBounds", () => {
    it("在区间内返回原值", () => {
      expect(restrictToBounds(5, 0, 10)).toBe(5);
    });

    it("小于下界返回下界", () => {
      expect(restrictToBounds(-5, 0, 10)).toBe(0);
    });

    it("大于上界返回上界", () => {
      expect(restrictToBounds(15, 0, 10)).toBe(10);
    });

    it("边界为 null 时不做限制", () => {
      expect(restrictToBounds(-100, null, 10)).toBe(-100);
      expect(restrictToBounds(100, 0, null)).toBe(100);
      expect(restrictToBounds(100, null, null)).toBe(100);
    });
  });

  describe("rotatedPoint", () => {
    it("0 度时保持坐标不变", () => {
      expect(rotatedPoint(50, 50, 20, 10, 0)).toEqual({ x: 20, y: 10 });
    });

    it("绕中心顺时针旋转 90 度", () => {
      const result = rotatedPoint(50, 50, 100, 50, 90);
      expect(result.x).toBeCloseTo(50);
      expect(result.y).toBeCloseTo(100);
    });

    it("旋转 180 度得到关于中心的对称点", () => {
      const result = rotatedPoint(50, 50, 100, 50, 180);
      expect(result.x).toBeCloseTo(0);
      expect(result.y).toBeCloseTo(50);
    });

    it("旋转 270 度等价于逆时针 90 度", () => {
      const result = rotatedPoint(50, 50, 100, 50, 270);
      expect(result.x).toBeCloseTo(50);
      expect(result.y).toBeCloseTo(0);
    });

    it("参考点即为原点时等价于直接旋转向量", () => {
      const result = rotatedPoint(0, 0, 0, 100, 90);
      expect(result.x).toBeCloseTo(-100);
      expect(result.y).toBeCloseTo(0);
    });
  });

  describe("getAngle", () => {
    it("返回 0~360 的角度", () => {
      expect(getAngle(1, 0)).toBe(0);
      expect(getAngle(0, 1)).toBe(90);
      expect(getAngle(-1, 0)).toBe(180);
      expect(getAngle(0, -1)).toBe(270);
    });

    it("负角度会归一化到 0~360", () => {
      expect(getAngle(1, -1)).toBe(315);
      expect(getAngle(-1, -1)).toBe(225);
    });

    it("结果始终落在 [0, 360) 区间", () => {
      for (let deg = -720; deg <= 720; deg += 15) {
        const rad = (deg * Math.PI) / 180;
        const angle = getAngle(Math.cos(rad), Math.sin(rad));
        expect(angle).toBeGreaterThanOrEqual(0);
        expect(angle).toBeLessThan(360);
      }
    });
  });
});
