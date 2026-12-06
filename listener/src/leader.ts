
import { LISTENER_IDS, ListenerId } from "./types";
import { SOURCE_MODE } from "./config";

export const LEADER_ROUND_SECONDS = Number(process.env.LEADER_ROUND_SECONDS ?? 30);

export function leaderForRound(round: number, total = LISTENER_IDS.length): ListenerId {
  return LISTENER_IDS[((round % total) + total) % total];
}

export function leaderRound(nowMs = Date.now()): number {
  return Math.floor(nowMs / (LEADER_ROUND_SECONDS * 1000));
}

export function currentLeader(nowMs = Date.now()): ListenerId {
  if (SOURCE_MODE === "sepolia") {
    return "A";
  }

  return leaderForRound(leaderRound(nowMs));
}

export function isLeader(listenerId: ListenerId, nowMs = Date.now()): boolean {
  return currentLeader(nowMs) === listenerId;
}
