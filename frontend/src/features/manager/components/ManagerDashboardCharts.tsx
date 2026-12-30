
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import ActivityChartTooltip from "./ActivityChartTooltip";
import ModuleChartTooltip from "./ModuleChartTooltip";

import type { ManagerDashboard } from "../types/managerDashboard.types";

interface ManagerDashboardChartsProps {
  casesByModule: ManagerDashboard["casesByModule"];
  publishedCases: number;
  dailyActivity: ManagerDashboard["dailyActivity"];
}

const moduleColors = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#8b5cf6",
  "#ec4899",
];

export default function ManagerDashboardCharts({
  casesByModule,
  publishedCases,
  dailyActivity,
}: ManagerDashboardChartsProps) {
  return (
    <div className="space-y-6">

      {/* Cases by ERP Module */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">
            Knowledge Cases by Module
          </h2>

          <p className="mt-1 text-sm text-text-secondary">
            Distribution of published cases across ERP modules.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          {casesByModule.length === 0 ? (
            <p className="text-sm text-text-secondary">
              No published cases available.
            </p>
          ) : (
            <div className="grid items-center gap-6 lg:grid-cols-2">
              <div className="relative h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={casesByModule}
                      dataKey="caseCount"
                      nameKey="moduleName"
                      cx="50%"
                      cy="50%"
                      innerRadius={75}
                      outerRadius={110}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {casesByModule.map((module, index) => (
                        <Cell
                          key={module.moduleId}
                          fill={moduleColors[index % moduleColors.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip content={<ModuleChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-text-primary">
                    {publishedCases}
                  </span>

                  <span className="text-xs text-text-muted">
                    Total Cases
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {casesByModule.map((module, index) => (
                  <div
                    key={module.moduleId}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            moduleColors[index % moduleColors.length],
                        }}
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-text-primary">
                          {module.moduleName}
                        </p>

                        {module.moduleArabicName && (
                          <p className="text-xs text-text-muted">
                            {module.moduleArabicName}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="shrink-0 text-sm font-semibold text-text-primary">
                      {module.caseCount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Seven-Day Team Activity */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">
            Team Activity
          </h2>

          <p className="mt-1 text-sm text-text-secondary">
            Activity trends across the last seven days.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          {dailyActivity.length === 0 ? (
            <p className="text-sm text-text-secondary">
              No activity data available.
            </p>
          ) : (
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailyActivity.map((day) => ({
                    ...day,
                    dateLabel: new Date(
                      `${day.date}T00:00:00Z`
                    ).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      timeZone: "UTC",
                    }),
                  }))}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -15,
                    bottom: 5,
                  }}
                >
                  <defs>
                    <linearGradient id="createdGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>

                    <linearGradient id="updatedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>

                    <linearGradient id="submittedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>

                    <linearGradient id="approvedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>

                    <linearGradient id="rejectedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="currentColor"
                    opacity={0.1}
                  />

                  <XAxis
                    dataKey="dateLabel"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    content={<ActivityChartTooltip />}
                    cursor={{
                      stroke: "currentColor",
                      strokeDasharray: "4 4",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="casesCreated"
                    name="Cases Created"
                    stroke="#3b82f6"
                    fill="url(#createdGradient)"
                    strokeWidth={2}
                    stackId="1"
                  />

                  <Area
                    type="monotone"
                    dataKey="casesUpdated"
                    name="Cases Updated"
                    stroke="#10b981"
                    fill="url(#updatedGradient)"
                    strokeWidth={2}
                    stackId="1"
                  />

                  <Area
                    type="monotone"
                    dataKey="editRequestsSubmitted"
                    name="Requests Submitted"
                    stroke="#f59e0b"
                    fill="url(#submittedGradient)"
                    strokeWidth={2}
                    stackId="1"
                  />

                  <Area
                    type="monotone"
                    dataKey="editRequestsApproved"
                    name="Requests Approved"
                    stroke="#8b5cf6"
                    fill="url(#approvedGradient)"
                    strokeWidth={2}
                    stackId="1"
                  />

                  <Area
                    type="monotone"
                    dataKey="editRequestsRejected"
                    name="Requests Rejected"
                    stroke="#ef4444"
                    fill="url(#rejectedGradient)"
                    strokeWidth={2}
                    stackId="1"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
