/**
 * A partial grant (D-025): part of the full grant for part-time work, or for leaving before the vest
 * date (retirement, for example). Pure.
 *
 * factor = part-time share × worked share. The worked share is pro rata by days: the days from the
 * grant date to the leave date over the days of the vesting period, between 0 and 1. The shares still
 * vest on the normal vest date. Off (the switch in the settings), the factor is 1.
 */
import type { GrantConfig } from "./config";
import { daysBetween } from "./dates";

export interface PartialGrant {
  /** Part-time share, 0–1 (1 for full time). */
  partTime: number;
  /** Share of the vesting period worked, 0–1 (1 without a leave date). */
  worked: number;
  /** partTime × worked: the share of the full grant that is granted. */
  factor: number;
}

type PartialConfig = Pick<GrantConfig, "partial" | "partTimePct" | "leaveDate" | "grantDate">;

/** The partial grant of these settings, or null when the switch is off (the full grant). */
export function partialGrant(config: PartialConfig, vest: string): PartialGrant | null {
  if (!config.partial) return null;
  const partTime = Math.min(1, Math.max(0, config.partTimePct / 100));
  const worked = config.leaveDate ? workedShare(config.grantDate, config.leaveDate, vest) : 1;
  return { partTime, worked, factor: partTime * worked };
}

/** Days from the grant date to the leave date over the days of the vesting period, between 0 and 1. */
export function workedShare(grantDate: string, leaveDate: string, vest: string): number {
  const period = daysBetween(grantDate, vest);
  if (period <= 0) return 1;
  return Math.min(1, Math.max(0, daysBetween(grantDate, leaveDate) / period));
}

/** The factor to apply: 1 for the full grant. */
export function grantFactor(partial: PartialGrant | null): number {
  return partial ? partial.factor : 1;
}
