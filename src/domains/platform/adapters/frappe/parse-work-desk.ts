import { workDeskOverviewSchema } from "@/domains/platform/model";

export function parseWorkDeskOverview(value: unknown) {
  return workDeskOverviewSchema.parse(value);
}
