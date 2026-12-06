"use client";

import {
  SiApachespark, SiArduino, SiC, SiCplusplus, SiDocker, SiFlutter, SiGo, SiHuggingface, SiJavascript,
  SiKalilinux, SiNodedotjs, SiOpencv, SiOpenjdk, SiPandas, SiPwa, SiPython, SiPytorch, SiReact, SiRuby,
  SiRust, SiSwift, SiTensorflow, SiTypescript, SiWireshark,
} from "react-icons/si";
import {
  Binary, Boxes, Cloud, Code, Cpu, KeyRound, Layers, LayoutTemplate, MessagesSquare, Network, Route,
  Server, ShieldCheck,
} from "lucide-react";
import { LINES } from "./primitives";

// Real brand colours (fixed in both themes). fg = icon colour on that fill.
const BRAND = {
  SiJavascript: [SiJavascript, "#F7DF1E", "#1a1a1a"],
  SiPython: [SiPython, "#3776AB", "#FFD43B"],
  SiOpenjdk: [SiOpenjdk, "#E76F00", "#ffffff"],
  SiCplusplus: [SiCplusplus, "#00599C", "#ffffff"],
  SiC: [SiC, "#5C6BC0", "#ffffff"],
  SiGo: [SiGo, "#00ADD8", "#ffffff"],
  SiRuby: [SiRuby, "#CC342D", "#ffffff"],
  SiRust: [SiRust, "#1f1f1f", "#F74C00"],
  SiSwift: [SiSwift, "#F05138", "#ffffff"],
  SiTypescript: [SiTypescript, "#3178C6", "#ffffff"],
  SiReact: [SiReact, "#20232A", "#61DAFB"],
  SiNodedotjs: [SiNodedotjs, "#3C873A", "#ffffff"],
  SiFlutter: [SiFlutter, "#02569B", "#54C5F8"],
  SiPwa: [SiPwa, "#5A0FC8", "#ffffff"],
  SiTensorflow: [SiTensorflow, "#FF6F00", "#ffffff"],
  SiPytorch: [SiPytorch, "#EE4C2C", "#ffffff"],
  SiHuggingface: [SiHuggingface, "#FFD21E", "#1a1a1a"],
  SiOpencv: [SiOpencv, "#5C3EE8", "#ffffff"],
  SiKalilinux: [SiKalilinux, "#268BEE", "#ffffff"],
  SiWireshark: [SiWireshark, "#1679A7", "#ffffff"],
  SiPandas: [SiPandas, "#150458", "#E70488"],
  SiApachespark: [SiApachespark, "#E25A1C", "#ffffff"],
  SiDocker: [SiDocker, "#2496ED", "#ffffff"],
  SiArduino: [SiArduino, "#00878F", "#ffffff"],
};
const LINE_ICONS = { Binary, Boxes, Cloud, Code, Cpu, KeyRound, Layers, LayoutTemplate, MessagesSquare, Network, Server, ShieldCheck };

export default function CourseIcon({ name, size = 20, className = "" }) {
  const brand = BRAND[name];
  if (brand) {
    const Icon = brand[0];
    return <Icon size={size - 2} className={className} aria-hidden="true" />;
  }
  const Line = LINE_ICONS[name] || Route;
  return <Line size={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
}

/** Solid coloured icon tile: brand colour for brand icons, the category line colour otherwise. */
export function IconTile({ name, line = "blue", size = 44, iconSize = 22 }) {
  const brand = BRAND[name];
  const bg = brand ? brand[1] : (LINES[line] || LINES.blue).color;
  const fg = brand ? brand[2] : "#ffffff";
  return (
    <span
      className="grid place-items-center shrink-0 rounded-[11px] shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)]"
      style={{ width: size, height: size, background: bg, color: fg }}
    >
      <CourseIcon name={name} size={iconSize} />
    </span>
  );
}
