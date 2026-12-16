import { getCardColors, isValidGradient } from "../src/common/color";
import { describe, expect, it } from "@jest/globals";

describe("Test color.js", () => {
  it("getCardColors: should return expected values", () => {
    let colors = getCardColors({
      title_color: "f00",
      text_color: "0f0",
      ring_color: "0000ff",
      icon_color: "00f",
      bg_color: "fff",
      border_color: "fff",
      theme: "dark",
    });
    expect(colors).toStrictEqual({
      titleColor: "#f00",
      textColor: "#0f0",
      iconColor: "#00f",
      ringColor: "#0000ff",
      bgColor: "#fff",
      borderColor: "#fff",
    });
  });

  it("getCardColors: should fallback to default colors if color is invalid", () => {
    let colors = getCardColors({
      title_color: "invalidcolor",
      text_color: "0f0",
      icon_color: "00f",
      bg_color: "fff",
      border_color: "invalidColor",
      theme: "dark",
    });
    expect(colors).toStrictEqual({
      titleColor: "#2f80ed",
      textColor: "#0f0",
      iconColor: "#00f",
      ringColor: "#2f80ed",
      bgColor: "#fff",
      borderColor: "#e4e2e2",
    });
  });

  it("getCardColors: should fallback to specified theme colors if is not defined", () => {
    let colors = getCardColors({
      theme: "dark",
    });
    expect(colors).toStrictEqual({
      titleColor: "#fff",
      textColor: "#9f9f9f",
      ringColor: "#fff",
      iconColor: "#79ff97",
      bgColor: "#151515",
      borderColor: "#e4e2e2",
    });
  });

  it("isValidGradient: should accept numeric angles and reject malicious angles", () => {
    expect(isValidGradient(["60", "fff", "000"])).toBe(true);
    expect(isValidGradient(["-45.5", "fff", "000"])).toBe(true);
    expect(isValidGradient([" 90 ", "fff", "000"])).toBe(true);
    expect(
      isValidGradient(['90"/><script>alert(1)</script>', "fff", "000"]),
    ).toBe(false);
    expect(isValidGradient(["abc", "fff", "000"])).toBe(false);
    expect(isValidGradient(["90deg", "fff", "000"])).toBe(false);
    expect(isValidGradient(["60", "nothex", "000"])).toBe(false);
  });

  it("getCardColors: should fall back to non-gradient for malicious gradient angle", () => {
    let colors = getCardColors({
      bg_color: '90"/><script>alert(1)</script>,fff,000,f00',
      theme: "default",
    });
    expect(Array.isArray(colors.bgColor)).toBe(false);
    expect(String(colors.bgColor)).not.toContain("<script>");
    expect(String(colors.bgColor)).not.toContain("url(#gradient)");
  });

  it("getCardColors: should return ring color equal to title color if not ring color is defined", () => {
    let colors = getCardColors({
      title_color: "f00",
      text_color: "0f0",
      icon_color: "00f",
      bg_color: "fff",
      border_color: "fff",
      theme: "dark",
    });
    expect(colors).toStrictEqual({
      titleColor: "#f00",
      textColor: "#0f0",
      iconColor: "#00f",
      ringColor: "#f00",
      bgColor: "#fff",
      borderColor: "#fff",
    });
  });
});
