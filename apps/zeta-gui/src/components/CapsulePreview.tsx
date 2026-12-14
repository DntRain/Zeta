import React from "react";
import { Check, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { ThemeConfig } from "../types";

interface Props {
  theme: ThemeConfig;
  variant?: "candidates" | "semantic" | "stream";
}

function Keycap({ label, theme }: { label: string; theme: ThemeConfig }) {
  return (
    <span
      className="inline-flex h-5 items-center justify-center font-medium leading-none select-none"
      style={{
        backgroundColor: theme.keycap_bg,
        border: `0.8px solid ${theme.keycap_border}`,
        color: theme.text_color,
        borderRadius: 5,
        fontSize: Math.max(9.5, theme.badge_font_size - 0.5),
        padding: "0 6.5px",
      }}
    >
      {label}
    </span>
  );
}

function IconBadge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center justify-center shrink-0"
      style={{
        width: 20,
        height: 20,
        borderRadius: 5.5,
        backgroundColor: `${color.slice(0, 7)}21`,
        color: color.slice(0, 7),
      }}
    >
      {children}
    </span>
  );
}

function VectorArrow({ color }: { color: string }) {
  return (
    <svg width="14" height="12" viewBox="0 0 14 12" fill="none" className="shrink-0 opacity-85">
      <path
        d="M1.5 6H12.5M9.4 3.1L12.5 6L9.4 8.9"
        stroke={color.slice(0, 7)}
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function normalizeHex6(raw: string, fallback: string): string {
  const s = raw.trim();
  if (/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(s)) {
    return s.slice(0, 7);
  }
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  }
  return fallback;
}

function isLightHex(raw: string): boolean {
  const hex = normalizeHex6(raw, "#1e1e2e");
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.55;
}

/**
 * 1:1 live interactive preview mirroring `frontends/zeta-wayland/src/popup.rs` (exact macOS IME).
 */
export const CapsulePreview: React.FC<Props> = ({ theme, variant = "candidates" }) => {
  const inset = Math.max(3.5, Math.min(6, theme.padding_y));
  const outerRadius = Math.max(0, Math.min(20, theme.border_radius));
  const innerRadius =
    outerRadius <= 0 ? 0 : Math.max(Math.min(outerRadius * 0.5, 5), outerRadius - inset);
  const gridCellRadius =
    outerRadius <= 0 ? 0 : Math.max(3, Math.min(6, outerRadius - 3));
  const panelShadow = theme.shadow !== false ? "0 6px 20px rgba(0, 0, 0, 0.14)" : "none";
  const showShortcuts = theme.show_shortcut_hints !== false;
  const accentHex = normalizeHex6(theme.accent_color, "#5085fb");
  const accentTextHex = normalizeHex6(theme.accent_text_color, "#ffffff");
  const semanticHex = normalizeHex6(theme.semantic_accent_color, "#28cd41");
  const mutedHex = normalizeHex6(theme.muted_color, "#8e8e93");
  const accentTintBg = `${accentHex}${isLightHex(theme.background) ? "24" : "38"}`;

  const hintPanelStyle: React.CSSProperties = {
    backgroundColor: theme.background,
    border: `${Math.max(0.8, theme.border_width)}px solid ${theme.border_color}`,
    borderRadius: `${outerRadius}px`,
    padding: `${inset}px ${inset + 5}px`,
    fontFamily: theme.font_family,
    fontSize: `${theme.font_size}px`,
    color: theme.text_color,
    gap: `${Math.max(5, theme.item_gap)}px`,
    boxShadow: panelShadow,
  };

  if (variant === "stream") {
    return (
      <div
        className="inline-flex h-9 items-stretch overflow-hidden"
        style={{
          ...hintPanelStyle,
          padding: 0,
          gap: 0,
        }}
      >
        <span
          className="inline-flex items-center px-[11px] font-medium whitespace-nowrap leading-none"
          style={{
            backgroundColor: accentTintBg,
            color: accentHex,
          }}
        >
          上传到 Github
        </span>
        <span
          className="inline-flex items-center px-[11px]"
          style={{ gap: `${Math.max(5, theme.item_gap)}px` }}
        >
          {showShortcuts && <Keycap label="Tab" theme={theme} />}
          <span
            className="leading-none"
            style={{ color: showShortcuts ? theme.muted_color : theme.text_color }}
          >
            上传到 GitHub
          </span>
          {showShortcuts && <Keycap label="Alt ⌫" theme={theme} />}
        </span>
      </div>
    );
  }

  if (variant === "semantic") {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div
          className="inline-flex h-9 items-center"
          style={{
            ...hintPanelStyle,
            border: `${Math.max(0.8, theme.border_width)}px solid ${semanticHex}80`,
          }}
        >
          <IconBadge color={theme.semantic_accent_color}>
            <Sparkles className="w-3 h-3" />
          </IconBadge>
          <span className="line-through opacity-75 leading-none" style={{ color: theme.muted_color }}>
            无赶方案
          </span>
          <VectorArrow color={theme.semantic_accent_color} />
          <span className="font-medium leading-none" style={{ color: theme.semantic_accent_color }}>
            无感方案
          </span>
          {showShortcuts && (
            <>
              <span className="h-3.5 w-px opacity-75" style={{ backgroundColor: theme.border_color }} />
              <Keycap label="Alt ↵" theme={theme} />
            </>
          )}
        </div>

        <div
          className="inline-flex h-9 items-center"
          style={{
            ...hintPanelStyle,
            border: `${Math.max(0.8, theme.border_width)}px solid ${semanticHex}80`,
          }}
        >
          <IconBadge color={theme.semantic_accent_color}>
            <Check className="w-3 h-3 stroke-[2.5]" />
          </IconBadge>
          <span className="line-through opacity-75 leading-none" style={{ color: theme.muted_color }}>
            无赶方案
          </span>
          <VectorArrow color={theme.semantic_accent_color} />
          <span className="font-medium leading-none">无感方案</span>
          {showShortcuts && (
            <>
              <span className="h-3.5 w-px opacity-75" style={{ backgroundColor: theme.border_color }} />
              <Keycap label="Alt ⌫" theme={theme} />
            </>
          )}
        </div>
      </div>
    );
  }

  const FloatingDots = () => (
    <div className="flex items-center justify-center gap-[5px] pt-[5px]">
      {[0, 1, 2].map((dotIdx) => (
        <span
          key={dotIdx}
          className="rounded-full"
          style={{
            width: dotIdx === 0 ? 4.8 : 3.8,
            height: dotIdx === 0 ? 4.8 : 3.8,
            backgroundColor:
              dotIdx === 0 ? accentHex : `${mutedHex}75`,
          }}
        />
      ))}
    </div>
  );

  if (theme.tab_picker_layout === "grid") {
    const gridCandidates = [
      "你好",
      "拟好",
      "泥好",
      "妮好",
      "尼好",
      "逆好",
      "匿好",
      "腻好",
      "nihao",
    ];
    return (
      <div className="inline-flex flex-col items-center">
        <div
          className="inline-grid grid-cols-3 overflow-hidden"
          style={{
            backgroundColor: theme.background,
            border: `${Math.max(0.8, theme.border_width)}px solid ${theme.border_color}`,
            borderRadius: `${outerRadius}px`,
            fontFamily: theme.font_family,
            fontSize: `${theme.font_size}px`,
            color: theme.text_color,
            boxShadow: panelShadow,
          }}
        >
          {gridCandidates.map((cand, idx) => {
            const selected = idx === 1;
            const col = idx % 3;
            const row = Math.floor(idx / 3);
            return (
              <span
                key={cand}
                className="inline-flex h-[32px] min-w-[76px] items-center p-[3px] whitespace-nowrap"
                style={{
                  borderLeft: col > 0 ? `1px solid ${theme.border_color}` : undefined,
                  borderTop: row > 0 ? `1px solid ${theme.border_color}` : undefined,
                }}
              >
                <span
                  className="inline-flex h-full w-full items-center gap-1 px-[7px]"
                  style={{
                    backgroundColor: selected ? theme.accent_color : "transparent",
                    color: selected ? theme.accent_text_color : theme.text_color,
                    borderRadius: selected ? `${gridCellRadius}px` : undefined,
                  }}
                >
                  <span
                    style={{
                      fontSize: theme.badge_font_size,
                      color: selected ? `${accentTextHex}e0` : theme.muted_color,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span>{cand}</span>
                </span>
              </span>
            );
          })}
        </div>
        <FloatingDots />
      </div>
    );
  }

  const candidates = ["欢迎你下载体验", "欢迎你", "欢迎", "幻影", "寰映"];
  return (
    <div
      className="inline-flex items-center max-w-full overflow-x-auto"
      style={{
        backgroundColor: theme.background,
        border: `${Math.max(0.8, theme.border_width)}px solid ${theme.border_color}`,
        borderRadius: `${outerRadius}px`,
        padding: `${inset}px`,
        fontFamily: theme.font_family,
        fontSize: `${theme.font_size}px`,
        color: theme.text_color,
        gap: "3px",
        boxShadow: panelShadow,
      }}
    >
      {candidates.map((cand, idx) => {
        const selected = idx === 0;
        return (
          <span
            key={cand}
            className="inline-flex h-[28px] items-baseline gap-1 px-2.5 whitespace-nowrap"
            style={
              selected
                ? {
                    backgroundColor: theme.accent_color,
                    color: theme.accent_text_color,
                    borderRadius: `${innerRadius}px`,
                    lineHeight: "28px",
                  }
                : { lineHeight: "28px" }
            }
          >
            <span
              style={{
                fontSize: theme.badge_font_size,
                color: selected ? `${accentTextHex}e0` : theme.muted_color,
              }}
            >
              {idx + 1}
            </span>
            <span>{cand}</span>
          </span>
        );
      })}
      <span className="mx-1 h-3 w-px opacity-75" style={{ backgroundColor: theme.border_color }} />
      <span
        className="inline-flex h-[28px] items-center gap-0.5 pr-1 shrink-0 tabular-nums"
        style={{ color: theme.muted_color, fontSize: theme.badge_font_size }}
      >
        <ChevronLeft className="w-3 h-3 opacity-35" />
        <span>1/3</span>
        <ChevronRight className="w-3 h-3 opacity-90" />
      </span>
    </div>
  );
};
