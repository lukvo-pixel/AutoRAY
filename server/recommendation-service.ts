// Vizo Feed Recommendation Engine
// Implements TikTok-like scoring with interest tracking and viral testing

import { sql } from "drizzle-orm";

export interface VideoInteractionEvent {
  userId: string;
  videoId: string;
  watchTimeSeconds: number;
  videoLengthSeconds?: number;
  liked?: boolean;
  commented?: boolean;
  shared?: boolean;
  followedCreator?: boolean;
}

/**
 * Calculates watch ratio and interaction flags
 * watch_ratio = watch_time / video_length
 * completed = watch_ratio >= 0.9
 * skipped_quickly = watch_time < 2 seconds
 */
export function calculateInteractionMetrics(
  watchTimeSeconds: number,
  videoLengthSeconds: number = 30
) {
  const watchRatio = Math.min(1, watchTimeSeconds / Math.max(1, videoLengthSeconds));
  const completed = watchRatio >= 0.9;
  const skippedQuickly = watchTimeSeconds < 2;
  
  return { watchRatio, completed, skippedQuickly };
}

/**
 * Video Score Formula
 * Weighs different engagement signals to rank videos
 * 
 * score = (avg_watch_ratio * 4) + (like_rate * 3) + (comment_rate * 3) 
 *         + (share_rate * 5) + (follow_rate * 6) - (skip_rate * 4)
 */
export function calculateVideoScore(
  stats: {
    avgWatchRatio: number;
    likeCount: number;
    commentCount: number;
    shareCount: number;
    followCount: number;
    skipCount: number;
    totalViews: number;
  }
): number {
  const safeViews = Math.max(1, stats.totalViews);
  
  const likeRate = stats.likeCount / safeViews;
  const commentRate = stats.commentCount / safeViews;
  const shareRate = stats.shareCount / safeViews;
  const followRate = stats.followCount / safeViews;
  const skipRate = stats.skipCount / safeViews;

  const score =
    stats.avgWatchRatio * 4 +
    likeRate * 3 +
    commentRate * 3 +
    shareRate * 5 +
    followRate * 6 -
    skipRate * 4;

  return Math.max(0, score);
}

/**
 * Calculates personalized score for a video based on user interests
 * Boosts videos that match user's interest tags
 */
export function calculatePersonalizedScore(
  baseScore: number,
  userInterests: Record<string, number>,
  videoTags: string[]
): number {
  let interestBoost = 0;

  for (const tag of videoTags) {
    const weight = userInterests[tag] || 0;
    interestBoost += weight * 0.5;
  }

  return baseScore + interestBoost;
}

/**
 * Updates user interests based on video tags and watch ratio
 * Interest weight increases with watch time for tags on watched videos
 */
export function updateUserInterests(
  currentInterests: Record<string, number>,
  videoTags: string[],
  watchRatio: number,
  skippedQuickly: boolean
): Record<string, number> {
  const updated = { ...currentInterests };

  for (const tag of videoTags) {
    const currentWeight = updated[tag] || 0;
    let adjustment = watchRatio; // Weight increases with watch ratio

    if (skippedQuickly) {
      adjustment = Math.max(0, adjustment - 0.1); // Small penalty for skipping
    }

    updated[tag] = currentWeight + adjustment;
  }

  return updated;
}

/**
 * Determines promotion stage for new videos
 * Stage 0: new (no stats)
 * Stage 1: tested with ~10 users
 * Stage 2: tested with ~100 users
 * Stage 3: fully in rotation
 */
export function getPromotionStage(
  viewsCount: number,
  avgWatchRatio: number,
  likeRate: number
): number {
  // Bad performance - stay at stage 0 or demote
  if (avgWatchRatio < 0.3 || likeRate < 0.05) {
    return 0;
  }

  // If only a few views
  if (viewsCount < 10) {
    return 1;
  }

  // If ~10 views with good performance, promote to stage 2
  if (viewsCount < 100 && avgWatchRatio > 0.5 && likeRate > 0.1) {
    return 2;
  }

  // If enough views with decent performance
  if (viewsCount >= 100 && avgWatchRatio > 0.4 && likeRate > 0.08) {
    return 3;
  }

  return viewsCount < 10 ? 1 : 2;
}

/**
 * Generates feed ranking with exploration factor
 * 80% personalized top-ranked videos
 * 20% random new videos for discovery
 */
export function rankFeedWithExploration(
  personalizedVideos: Array<{ id: string; score: number }>,
  explorationVideos: Array<{ id: string; score: number }>
): Array<{ id: string; score: number; reason: "personalized" | "exploration" }> {
  const feed: Array<{ id: string; score: number; reason: "personalized" | "exploration" }> = [];
  
  const personalizedCount = Math.ceil(personalizedVideos.length * 0.8);
  const explorationCount = personalizedVideos.length - personalizedCount;

  // Add top personalized videos (80%)
  for (let i = 0; i < personalizedCount && i < personalizedVideos.length; i++) {
    feed.push({
      id: personalizedVideos[i].id,
      score: personalizedVideos[i].score,
      reason: "personalized",
    });
  }

  // Add random exploration videos (20%)
  const shuffled = [...explorationVideos].sort(() => Math.random() - 0.5);
  for (let i = 0; i < explorationCount && i < shuffled.length; i++) {
    feed.push({
      id: shuffled[i].id,
      score: shuffled[i].score,
      reason: "exploration",
    });
  }

  return feed;
}
