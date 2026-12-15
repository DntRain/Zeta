import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { StatsSnapshot } from "../types";
import { Badge } from "./ui/badge";

interface Props {
  stats: StatsSnapshot | null;
}

function formatUptime(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${secs}s`;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString();
}

function ChartTooltip({
  active,
  payload,
  label,
  unit = "",
}: {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    payload?: { fill?: string; color?: string };
  }>;
  label?: string;
  unit?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-2.5 py-1.5 text-[11.5px] text-popover-foreground shadow-lg">
      {label && <div className="mb-1 font-medium text-foreground">{label}</div>}
      <div className="space-y-0.5">
        {payload.map((entry, idx) => {
          const swatch = entry.color || entry.payload?.fill || entry.payload?.color || "#3b82f6";
          return (
            <div key={idx} className="flex items-center justify-between gap-4 tabular-nums">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span
                  className="inline-block h-2 w-2 rounded-[2px]"
                  style={{ backgroundColor: swatch }}
                />
                {entry.name}
              </span>
              <span className="font-mono font-medium text-foreground">
                {typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}
                {unit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TelemetryDashboard({ stats }: Props) {
  const totalKeystrokes = stats?.total_keystrokes ?? 0;
  const l0 = stats?.l0_passthrough ?? 0;
  const l1 = stats?.l1_sync_evals ?? 0;
  const replaces = stats?.stream_replaces ?? 0;
  const tabPicks = stats?.tab_picks ?? 0;
  const undoFlips = stats?.undo_flips ?? 0;
  const l2Reqs = stats?.l2_requests ?? 0;
  const l2Errors = stats?.l2_errors ?? 0;

  const semTriggers = stats?.semantic_triggers ?? 0;
  const semSuggestions = stats?.semantic_suggestions ?? 0;
  const semAccepts = stats?.semantic_accepts ?? 0;
  const semAuto = stats?.semantic_auto_applies ?? 0;
  const semIgnores = stats?.semantic_ignores ?? 0;
  const semUndos = stats?.semantic_undos ?? 0;
  const semErrors = stats?.semantic_errors ?? 0;

  const acceptDenom = Math.max(1, semSuggestions + semAuto);
  const acceptRate =
    semSuggestions + semAuto > 0
      ? `${(((semAccepts + semAuto) / acceptDenom) * 100).toFixed(1)}%`
      : "—";

  const privacyPwd = stats?.privacy_password_blocks ?? 0;
  const privacyApp = stats?.privacy_app_blocks ?? 0;
  const privacySecret = stats?.privacy_secret_blocks ?? 0;
  const privacyTotal = privacyPwd + privacyApp + privacySecret;

  const cloudReqs = stats?.cloud_daily_requests ?? 0;
  const cloudMaxReqs = Math.max(1, stats?.daily_max_requests ?? 1500);
  const cloudCost = stats?.cloud_daily_estimated_cost_usd ?? 0;
  const cloudMaxCost = Math.max(0.01, stats?.daily_max_cost_usd ?? 0.5);
  const promptTokens = stats?.cloud_daily_prompt_tokens ?? 0;
  const compTokens = stats?.cloud_daily_completion_tokens ?? 0;
  const totalTokens = promptTokens + compTokens;

  const reqRatio = Math.min(100, (cloudReqs / cloudMaxReqs) * 100);
  const costRatio = Math.min(100, (cloudCost / cloudMaxCost) * 100);

  const routedTotal = l0 + l1;
  const l0Pct = routedTotal > 0 ? (l0 / routedTotal) * 100 : 0;
  const l1Pct = routedTotal > 0 ? (l1 / routedTotal) * 100 : 0;

  const interactionData = [
    { name: "替换", count: replaces, fill: "#3b82f6" },
    { name: "重排", count: l2Reqs, fill: "#94a3b8" },
    { name: "选词", count: tabPicks, fill: "#71717a" },
    { name: "撤销", count: undoFlips, fill: "#a1a1aa" },
  ];
  const hasInteractions = interactionData.some((d) => d.count > 0);

  const l1P50 = stats?.l1_latency_p50_us ?? 0;
  const l1P99 = stats?.l1_latency_p99_us ?? 0;
  const l2P50 = stats?.l2_latency_p50_ms ?? 0;
  const l2P99 = stats?.l2_latency_p99_ms ?? 0;
  const semP50 = stats?.semantic_latency_p50_ms ?? 0;
  const semP99 = stats?.semantic_latency_p99_ms ?? 0;

  const latencyTiers = [
    {
      name: "L1 同步",
      p50: l1P50,
      p99: l1P99,
      unit: "μs",
      max: Math.max(200, l1P99 * 1.25),
      meta: `${l1.toLocaleString()} 次`,
    },
    {
      name: "L2 小模型",
      p50: l2P50,
      p99: l2P99,
      unit: "ms",
      max: Math.max(100, l2P99 * 1.25),
      meta: l2Errors > 0 ? `${l2Reqs} 次 · ${l2Errors} 异常` : `${l2Reqs} 次`,
    },
    {
      name: "L3 语境",
      p50: semP50,
      p99: semP99,
      unit: "ms",
      max: Math.max(2500, semP99 * 1.2),
      meta: `${semTriggers} 次`,
    },
  ];

  const semanticBreakdown = [
    { name: "采纳", value: semAccepts, color: "#10b981" },
    { name: "回改", value: semAuto, color: "#3b82f6" },
    { name: "忽略", value: semIgnores, color: "#71717a" },
    { name: "撤回", value: semUndos, color: "#f59e0b" },
    { name: "异常", value: semErrors, color: "#ef4444" },
  ];
  const semanticTotalOutcomes = semanticBreakdown.reduce((acc, item) => acc + item.value, 0);
  const donutData =
    semanticTotalOutcomes > 0
      ? semanticBreakdown.filter((d) => d.value > 0)
      : [{ name: "暂无", value: 1, color: "var(--secondary)" }];

  const privacyItems = [
    { name: "密码框", count: privacyPwd, color: "#3b82f6" },
    { name: "黑名单", count: privacyApp, color: "#94a3b8" },
    { name: "密钥拦截", count: privacySecret, color: "#f59e0b" },
  ];

  return (
    <div className="mx-auto max-w-[960px] space-y-5 px-7 py-6">
      {/* 4-Column Summary Strip */}
      <div className="grid grid-cols-2 divide-y divide-border/60 rounded-xl border border-border/70 bg-card lg:grid-cols-4 lg:divide-y-0 lg:divide-x">
        <div className="px-4 py-3.5">
          <div className="text-[11.5px] text-muted-foreground">按键总数</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[22px] font-semibold tracking-tight text-foreground tabular-nums">
              {formatCompact(totalKeystrokes)}
            </span>
            <span className="text-[11.5px] text-muted-foreground tabular-nums">
              {formatUptime(stats?.uptime_secs ?? 0)}
            </span>
          </div>
          <div className="mt-1 text-[11.5px] text-muted-foreground tabular-nums">
            替换 {replaces} · {stats?.day_key ?? "today"}
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="text-[11.5px] text-muted-foreground">L1 延迟</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[22px] font-semibold tracking-tight text-foreground tabular-nums">
              {l1P50}
              <span className="ml-0.5 text-[13px] font-normal text-muted-foreground">μs</span>
            </span>
            <span className="text-[11.5px] text-muted-foreground tabular-nums">P99 {l1P99}μs</span>
          </div>
          <div className="mt-1 text-[11.5px] text-muted-foreground tabular-nums">
            L2 {l2P50}ms
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="text-[11.5px] text-muted-foreground">语义采纳</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[22px] font-semibold tracking-tight text-foreground tabular-nums">
              {acceptRate}
            </span>
            <span className="text-[11.5px] text-muted-foreground tabular-nums">{semTriggers} 次</span>
          </div>
          <div className="mt-1 text-[11.5px] text-muted-foreground tabular-nums">
            采纳 {semAccepts} · 撤回 {semUndos}
          </div>
        </div>

        <div className="px-4 py-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] text-muted-foreground">云端估算</span>
            {stats?.cloud_budget_tripped && <Badge variant="destructive">已熔断</Badge>}
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[22px] font-semibold tracking-tight text-foreground tabular-nums">
              ${cloudCost.toFixed(4)}
            </span>
            <span className="text-[11.5px] text-muted-foreground tabular-nums">
              / ${cloudMaxCost.toFixed(2)}
            </span>
          </div>
          <div className="mt-1 text-[11.5px] text-muted-foreground tabular-nums">
            拦截 {privacyTotal} · {formatCompact(totalTokens)} tok
          </div>
        </div>
      </div>

      {/* Band 1: Input Activity & Latency */}
      <div className="grid grid-cols-1 divide-y divide-border/60 rounded-xl border border-border/70 bg-card lg:grid-cols-2 lg:divide-y-0 lg:divide-x">
        {/* Left: Routing Ratio + Interaction Chart */}
        <div className="flex flex-col justify-between gap-4 p-5">
          <h3 className="text-[13px] font-semibold text-foreground">输入分布</h3>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11.5px] tabular-nums">
              <span className="text-muted-foreground">
                L0 直通 <strong className="font-mono text-foreground">{l0.toLocaleString()}</strong>{" "}
                <span>({l0Pct.toFixed(0)}%)</span>
              </span>
              <span className="text-muted-foreground">
                L1 评估 <strong className="font-mono text-foreground">{l1.toLocaleString()}</strong>{" "}
                <span>({l1Pct.toFixed(0)}%)</span>
              </span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-secondary">
              {routedTotal > 0 ? (
                <>
                  <div className="h-full bg-foreground/75" style={{ width: `${l0Pct}%` }} />
                  <div className="h-full bg-[#3b82f6]" style={{ width: `${l1Pct}%` }} />
                </>
              ) : (
                <div className="h-full w-full bg-secondary" />
              )}
            </div>
          </div>

          <div className="relative h-[168px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={interactionData}
                margin={{ top: 6, right: 6, left: -20, bottom: 0 }}
                barCategoryGap="30%"
              >
                <CartesianGrid stroke="var(--border)" strokeOpacity={0.5} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11.5 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--sidebar-row-hover)" }}
                  content={<ChartTooltip unit=" 次" />}
                />
                <Bar
                  dataKey="count"
                  name="次数"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                  isAnimationActive={false}
                >
                  {interactionData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            {!hasInteractions && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-4 text-[12px] text-muted-foreground">
                暂无数据
              </div>
            )}
          </div>
        </div>

        {/* Right: Latency Rows */}
        <div className="flex flex-col justify-between p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-semibold text-foreground">响应延迟</h3>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-[2px] bg-[#3b82f6]" />
                P50
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-[2px] bg-[#3b82f6]/35" />
                P99
              </span>
            </div>
          </div>

          <div className="mt-4 divide-y divide-border/60">
            {latencyTiers.map((tier) => {
              const p50Pct =
                tier.p50 > 0 ? Math.max(4, Math.min(100, (tier.p50 / tier.max) * 100)) : 0;
              const p99Pct =
                tier.p99 > 0 ? Math.max(p50Pct + 2, Math.min(100, (tier.p99 / tier.max) * 100)) : 0;

              return (
                <div key={tier.name} className="space-y-2 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[12.5px] font-medium text-foreground">{tier.name}</span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">{tier.meta}</span>
                    </div>
                    <div className="shrink-0 text-right font-mono text-[12px] tabular-nums">
                      <span className="text-foreground">
                        {tier.p50}
                        {tier.unit}
                      </span>
                      <span className="mx-1 text-muted-foreground/60">/</span>
                      <span className="text-muted-foreground">
                        {tier.p99}
                        {tier.unit}
                      </span>
                    </div>
                  </div>
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    {p99Pct > 0 && (
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-[#3b82f6]/35"
                        style={{ width: `${p99Pct}%` }}
                      />
                    )}
                    {p50Pct > 0 && (
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-[#3b82f6]"
                        style={{ width: `${p50Pct}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Band 2: Semantic Loop & Privacy/Quota */}
      <div className="grid grid-cols-1 divide-y divide-border/60 rounded-xl border border-border/70 bg-card lg:grid-cols-2 lg:divide-y-0 lg:divide-x">
        {/* Left: Semantic Donut */}
        <div className="p-5">
          <div className="mb-4 flex items-baseline justify-between">
            <h3 className="text-[13px] font-semibold text-foreground">语境纠错</h3>
            <span className="font-mono text-[11.5px] text-muted-foreground tabular-nums">
              {semanticTotalOutcomes} 次
            </span>
          </div>

          <div className="grid grid-cols-12 items-center gap-4">
            <div className="relative col-span-5 h-[148px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    startAngle={90}
                    endAngle={-270}
                    innerRadius={42}
                    outerRadius={60}
                    stroke="var(--card)"
                    strokeWidth={donutData.length > 1 ? 2 : 0}
                    paddingAngle={donutData.length > 1 ? 2 : 0}
                    isAnimationActive={false}
                  >
                    {donutData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip unit=" 次" />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[16px] font-semibold text-foreground tabular-nums">
                  {acceptRate}
                </span>
                <span className="text-[10.5px] text-muted-foreground">采纳率</span>
              </div>
            </div>

            <div className="col-span-7 divide-y divide-border/50">
              {semanticBreakdown.map((item) => {
                const pct =
                  semanticTotalOutcomes > 0
                    ? ((item.value / semanticTotalOutcomes) * 100).toFixed(0)
                    : "0";
                return (
                  <div
                    key={item.name}
                    className="flex items-center justify-between py-1.5 text-[12px] tabular-nums"
                  >
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-mono text-foreground">
                      {item.value}
                      <span className="ml-2 inline-block w-8 text-right text-muted-foreground">
                        {pct}%
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Privacy & Quotas */}
        <div className="flex flex-col justify-between gap-5 p-5">
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between">
              <h3 className="text-[13px] font-semibold text-foreground">隐私拦截</h3>
              <span className="font-mono text-[11.5px] text-muted-foreground tabular-nums">
                {privacyTotal} 次
              </span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-secondary">
              {privacyTotal > 0 ? (
                privacyItems.map((item) =>
                  item.count > 0 ? (
                    <div
                      key={item.name}
                      style={{
                        width: `${(item.count / privacyTotal) * 100}%`,
                        backgroundColor: item.color,
                      }}
                      title={`${item.name}: ${item.count}`}
                    />
                  ) : null
                )
              ) : (
                <div className="w-full bg-secondary" />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] tabular-nums">
              {privacyItems.map((item) => (
                <span key={item.name} className="flex items-center gap-1.5 text-muted-foreground">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                  <strong className="font-mono font-medium text-foreground">{item.count}</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-border/60 pt-4">
            <div className="flex items-baseline justify-between">
              <h3 className="text-[13px] font-semibold text-foreground">云端配额</h3>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                In {formatCompact(promptTokens)} / Out {formatCompact(compTokens)}
              </span>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between text-[11.5px] tabular-nums">
                  <span className="text-muted-foreground">日请求</span>
                  <span className="font-mono text-foreground">
                    {cloudReqs} / {cloudMaxReqs} ({reqRatio.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-foreground/75"
                    style={{ width: `${Math.max(reqRatio, cloudReqs > 0 ? 1.5 : 0)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11.5px] tabular-nums">
                  <span className="text-muted-foreground">日费用</span>
                  <span className="font-mono text-foreground">
                    ${cloudCost.toFixed(4)} / ${cloudMaxCost.toFixed(2)} ({costRatio.toFixed(2)}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full rounded-full ${
                      costRatio > 80 ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.max(costRatio, cloudCost > 0 ? 1.5 : 0)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
