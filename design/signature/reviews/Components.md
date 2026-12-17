# Component and layout inventory

This is a source index for design migration. It includes every non-test TSX file outside the screen list plus the six web stylesheets. A file can contain multiple components. Names and counts do not imply that all branches of a component render at runtime.

**Review signals** come from literal source matches, including comments and fallbacks. They indicate where to look, not verified defects. Small type means a numeric font size from 8 to 11. Muted means a muted text token. Hex means a six-digit hexadecimal color. The final column counts file lines, including styles.


## Mobile · celebrations

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/celebrations/AchievementUnlock.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/celebrations/AchievementUnlock.tsx) | Small type, Motion, Dialog | 298 |

## Mobile · challenges

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/challenges/ChallengeCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/challenges/ChallengeCard.tsx) | Muted | 263 |
| [src/components/challenges/ChallengeLeaderboard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/challenges/ChallengeLeaderboard.tsx) | Muted | 294 |

## Mobile · effects

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/effects/ConfettiEffect.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/effects/ConfettiEffect.tsx) | Motion | 127 |

## Mobile · feed

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/feed/CommentsSheet.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/feed/CommentsSheet.tsx) | Muted, Input, Dialog | 451 |
| [src/components/feed/FeedEmptyState.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/feed/FeedEmptyState.tsx) | — | 97 |
| [src/components/feed/FeedEventCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/feed/FeedEventCard.tsx) | Small type, Muted | 221 |
| [src/components/feed/FeedFilterBar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/feed/FeedFilterBar.tsx) | — | 77 |
| [src/components/feed/ReactionBar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/feed/ReactionBar.tsx) | Motion | 131 |

## Mobile · gamification

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/gamification/StreakFlame.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/gamification/StreakFlame.tsx) | Hex, Motion | 158 |

## Mobile · home

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/home/CommunityPulse.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/home/CommunityPulse.tsx) | Muted | 181 |
| [src/components/home/HeroZone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/home/HeroZone.tsx) | Small type, Motion | 288 |
| [src/components/home/MomentumZone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/home/MomentumZone.tsx) | Small type, Muted | 204 |
| [src/components/home/TodayZone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/home/TodayZone.tsx) | Small type, Muted | 439 |

## Mobile · layouts and supporting files

| File | Review signals | Lines |
| --- | --- | ---: |
| [app/(tabs)/_layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/%28tabs%29/_layout.tsx) | Small type, Muted, Motion | 318 |
| [app/_layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/_layout.tsx) | Hex | 209 |

## Mobile · profile

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/profile/AchievementsTab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/profile/AchievementsTab.tsx) | Small type, Muted, Dialog | 565 |
| [src/components/profile/BodyMapTab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/profile/BodyMapTab.tsx) | Small type, Muted | 395 |
| [src/components/profile/DNATab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/profile/DNATab.tsx) | Small type, Muted | 392 |
| [src/components/profile/OverviewTab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/profile/OverviewTab.tsx) | Small type | 310 |
| [src/components/profile/ProfileHeader.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/profile/ProfileHeader.tsx) | Small type, Muted | 313 |
| [src/components/profile/ProfileTabs.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/profile/ProfileTabs.tsx) | Small type, Motion | 134 |

## Mobile · program

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/program/ProgramDayCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/program/ProgramDayCard.tsx) | Small type, Muted | 183 |
| [src/components/program/ProgramHeader.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/program/ProgramHeader.tsx) | Muted | 162 |

## Mobile · shared

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/AnimatedCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/AnimatedCard.tsx) | Motion | 67 |
| [src/components/AnimatedNumber.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/AnimatedNumber.tsx) | — | 51 |
| [src/components/AnimatedScreen.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/AnimatedScreen.tsx) | Motion | 67 |
| [src/components/Button.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/Button.tsx) | Motion | 96 |
| [src/components/Card.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/Card.tsx) | — | 24 |
| [src/components/ErrorBoundary.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/ErrorBoundary.tsx) | — | 91 |
| [src/components/MiniChart.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/MiniChart.tsx) | Small type | 110 |
| [src/components/OfflineBanner.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/OfflineBanner.tsx) | — | 44 |
| [src/components/Text.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/Text.tsx) | — | 46 |

## Mobile · skeleton

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/skeleton/ChallengesScreenSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/ChallengesScreenSkeleton.tsx) | — | 66 |
| [src/components/skeleton/FeedSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/FeedSkeleton.tsx) | — | 46 |
| [src/components/skeleton/HomeScreenSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/HomeScreenSkeleton.tsx) | — | 151 |
| [src/components/skeleton/LeaderboardScreenSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/LeaderboardScreenSkeleton.tsx) | — | 74 |
| [src/components/skeleton/MachineDetailSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/MachineDetailSkeleton.tsx) | — | 108 |
| [src/components/skeleton/ProfileScreenSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/ProfileScreenSkeleton.tsx) | — | 128 |
| [src/components/skeleton/ProgramScreenSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/ProgramScreenSkeleton.tsx) | — | 52 |
| [src/components/skeleton/ProgressScreenSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/ProgressScreenSkeleton.tsx) | — | 88 |
| [src/components/skeleton/Shimmer.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/Shimmer.tsx) | Hex, Motion | 134 |
| [src/components/skeleton/SkeletonBone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/SkeletonBone.tsx) | — | 51 |
| [src/components/skeleton/SkeletonGate.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/components/skeleton/SkeletonGate.tsx) | Motion | 100 |

## Web · (onboard)

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/(onboard)/components/TierCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28onboard%29/components/TierCard.tsx) | Muted, Motion | 226 |
| [src/app/(onboard)/components/WizardProgress.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28onboard%29/components/WizardProgress.tsx) | Muted | 121 |

## Web · QR entry

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/m/[slug]/components/AuthOTP.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/AuthOTP.tsx) | Muted | 252 |
| [src/app/m/[slug]/components/AuthPhone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/AuthPhone.tsx) | Muted, Input, Motion | 326 |
| [src/app/m/[slug]/components/MachineLanding.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/MachineLanding.tsx) | Muted, Motion | 264 |
| [src/app/m/[slug]/components/MusclePill.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/MusclePill.tsx) | — | 51 |
| [src/app/m/[slug]/components/OTPInput.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/OTPInput.tsx) | Input, Motion | 157 |
| [src/app/m/[slug]/components/OnboardExperience.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/OnboardExperience.tsx) | Muted, Motion | 122 |
| [src/app/m/[slug]/components/OnboardGoal.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/OnboardGoal.tsx) | Muted, Motion | 125 |
| [src/app/m/[slug]/components/PRCelebration.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/PRCelebration.tsx) | Muted, Motion | 181 |
| [src/app/m/[slug]/components/RPESelector.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/RPESelector.tsx) | Muted, Motion | 88 |
| [src/app/m/[slug]/components/SessionComplete.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/SessionComplete.tsx) | Muted | 434 |
| [src/app/m/[slug]/components/SetLogger.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/SetLogger.tsx) | — | 145 |
| [src/app/m/[slug]/components/SetSummaryRow.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/SetSummaryRow.tsx) | Muted | 81 |
| [src/app/m/[slug]/components/WelcomeMoment.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/components/WelcomeMoment.tsx) | Muted, Motion | 211 |

## Web · celebrations

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/celebrations/AchievementNotification.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/celebrations/AchievementNotification.tsx) | Hex, Motion | 63 |
| [src/components/celebrations/AchievementUnlock.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/celebrations/AchievementUnlock.tsx) | Hex | 194 |
| [src/components/celebrations/CelebrationManager.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/celebrations/CelebrationManager.tsx) | — | 56 |
| [src/components/celebrations/LevelUpOverlay.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/celebrations/LevelUpOverlay.tsx) | — | 203 |

## Web · checkIn

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/checkIn/CheckInEditor.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/CheckInEditor.tsx) | Input | 257 |
| [src/components/checkIn/CheckInMessage.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/CheckInMessage.tsx) | — | 168 |
| [src/components/checkIn/CheckInReplySection.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/CheckInReplySection.tsx) | Input | 114 |
| [src/components/checkIn/CheckInSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/CheckInSkeleton.tsx) | — | 26 |
| [src/components/checkIn/DataRow.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/DataRow.tsx) | — | 22 |
| [src/components/checkIn/MemberCheckInPage.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/MemberCheckInPage.tsx) | — | 112 |
| [src/components/checkIn/NexeraCoachAvatar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/NexeraCoachAvatar.tsx) | — | 28 |
| [src/components/checkIn/PastCheckInRow.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/PastCheckInRow.tsx) | — | 54 |
| [src/components/checkIn/PendingCheckInCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/PendingCheckInCard.tsx) | — | 93 |
| [src/components/checkIn/SentCheckInCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/SentCheckInCard.tsx) | — | 70 |
| [src/components/checkIn/StatPill.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/StatPill.tsx) | — | 22 |
| [src/components/checkIn/TrendRow.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/checkIn/TrendRow.tsx) | — | 40 |

## Web · dna

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/(member)/gym/components/dna/DNAArchetypeCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/DNAArchetypeCard.tsx) | Small type | 92 |
| [src/app/(member)/gym/components/dna/DNABuildingState.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/DNABuildingState.tsx) | Muted, Hex, Motion | 75 |
| [src/app/(member)/gym/components/dna/DNADimensionRow.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/DNADimensionRow.tsx) | Small type, Muted, Hex, Motion | 153 |
| [src/app/(member)/gym/components/dna/DNAHistoryChart.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/DNAHistoryChart.tsx) | Muted, Hex | 104 |
| [src/app/(member)/gym/components/dna/DNAProfileScreen.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/DNAProfileScreen.tsx) | Muted, Hex, Motion | 141 |
| [src/app/(member)/gym/components/dna/DNARadarChart.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/DNARadarChart.tsx) | Hex | 173 |
| [src/app/(member)/gym/components/dna/DNASkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/DNASkeleton.tsx) | Motion | 52 |
| [src/app/(member)/gym/components/dna/GymDNAStats.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/GymDNAStats.tsx) | Small type, Muted, Hex | 82 |
| [src/app/(member)/gym/components/dna/TrainerDNACard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/dna/TrainerDNACard.tsx) | Small type, Muted, Hex | 79 |
| [src/components/dna/DNAMiniPentagon.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/dna/DNAMiniPentagon.tsx) | — | 116 |

## Web · effects

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/effects/ConfettiEffect.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/effects/ConfettiEffect.tsx) | Motion | 172 |

## Web · feed

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/feed/GoalReachedCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/feed/GoalReachedCard.tsx) | Small type, Muted, Hex, Motion | 147 |
| [src/components/feed/GoalReactionButton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/feed/GoalReactionButton.tsx) | Hex, Motion | 102 |
| [src/components/feed/WorkoutShareCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/feed/WorkoutShareCard.tsx) | Small type, Muted, Hex, Motion | 185 |

## Web · gamification

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/gamification/StreakFlame.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/gamification/StreakFlame.tsx) | Hex | 86 |

## Web · gym

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/(member)/gym/components/ChallengePreview.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/ChallengePreview.tsx) | Small type, Muted, Hex, Motion | 189 |
| [src/app/(member)/gym/components/CommentSection.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/CommentSection.tsx) | Small type, Muted, Hex, Input | 216 |
| [src/app/(member)/gym/components/FeedEventCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/FeedEventCard.tsx) | Small type, Muted, Hex, Motion | 145 |
| [src/app/(member)/gym/components/FeedList.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/FeedList.tsx) | Small type, Muted, Hex, Motion | 164 |
| [src/app/(member)/gym/components/GymHeader.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/GymHeader.tsx) | Muted, Hex, Motion | 59 |
| [src/app/(member)/gym/components/LeaderboardPreview.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/LeaderboardPreview.tsx) | Small type, Muted, Hex, Motion | 154 |
| [src/app/(member)/gym/components/ReactionBar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/components/ReactionBar.tsx) | Hex, Motion | 75 |

## Web · home

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/(member)/home/components/ChallengeZone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/components/ChallengeZone.tsx) | Small type, Muted, Hex, Motion | 65 |
| [src/app/(member)/home/components/CommunityPulse.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/components/CommunityPulse.tsx) | Small type, Muted, Motion | 111 |
| [src/app/(member)/home/components/HeroMuscleAmbient.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/components/HeroMuscleAmbient.tsx) | — | 110 |
| [src/app/(member)/home/components/HeroZone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/components/HeroZone.tsx) | Small type, Hex, Motion | 179 |
| [src/app/(member)/home/components/HomeScreenSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/components/HomeScreenSkeleton.tsx) | — | 53 |
| [src/app/(member)/home/components/MomentumZone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/components/MomentumZone.tsx) | Small type, Muted, Hex, Motion | 135 |
| [src/app/(member)/home/components/QuickStatsRow.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/components/QuickStatsRow.tsx) | Small type, Muted, Hex, Motion | 70 |
| [src/app/(member)/home/components/TodayZone.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/components/TodayZone.tsx) | Small type, Muted, Hex, Motion | 227 |
| [src/components/home/WorkoutSharePrompt.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/home/WorkoutSharePrompt.tsx) | Small type, Muted, Motion | 179 |

## Web · layouts and supporting files

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/(member)/error.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/error.tsx) | — | 26 |
| [src/app/(member)/layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/layout.tsx) | — | 83 |
| [src/app/(onboard)/layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28onboard%29/layout.tsx) | — | 50 |
| [src/app/(trainer)/error.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28trainer%29/error.tsx) | — | 26 |
| [src/app/(trainer)/layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28trainer%29/layout.tsx) | Motion | 46 |
| [src/app/admin/error.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/error.tsx) | — | 26 |
| [src/app/admin/layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/layout.tsx) | Small type, Muted, Motion | 220 |
| [src/app/auth/layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/auth/layout.tsx) | — | 7 |
| [src/app/error.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/error.tsx) | — | 26 |
| [src/app/layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/layout.tsx) | — | 52 |
| [src/app/m/[slug]/MachineFlow.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/MachineFlow.tsx) | — | 104 |
| [src/app/m/layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/layout.tsx) | Hex | 38 |
| [src/app/owner/error.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/owner/error.tsx) | — | 26 |
| [src/app/owner/layout.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/owner/layout.tsx) | Small type, Muted, Motion | 153 |
| [src/app/sidebar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/sidebar.tsx) | — | 55 |
| [src/lib/contexts/MemberContext.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/lib/contexts/MemberContext.tsx) | — | 137 |
| [src/lib/contexts/StaffContext.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/lib/contexts/StaffContext.tsx) | — | 117 |

## Web · leaderboard

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/leaderboard/AnimatedLeaderboard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/leaderboard/AnimatedLeaderboard.tsx) | Small type, Hex | 207 |

## Web · machine

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/machine/AmbientGlow.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/machine/AmbientGlow.tsx) | — | 56 |

## Web · machines

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/machines/MachineForm.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/machines/MachineForm.tsx) | Input, Motion | 398 |

## Web · muscleMap

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/muscleMap/LegendItem.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/LegendItem.tsx) | Hex | 39 |
| [src/components/muscleMap/MachineMuscleContextCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/MachineMuscleContextCard.tsx) | — | 69 |
| [src/components/muscleMap/MuscleChip.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/MuscleChip.tsx) | — | 33 |
| [src/components/muscleMap/MuscleDetailCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/MuscleDetailCard.tsx) | — | 50 |
| [src/components/muscleMap/MuscleMapRecommendations.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/MuscleMapRecommendations.tsx) | — | 53 |
| [src/components/muscleMap/MuscleMapSVG.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/MuscleMapSVG.tsx) | — | 77 |
| [src/components/muscleMap/MuscleMapScreen.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/MuscleMapScreen.tsx) | Hex | 89 |
| [src/components/muscleMap/MuscleRecoveryBar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/MuscleRecoveryBar.tsx) | — | 27 |
| [src/components/muscleMap/RecoveryStatePill.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/muscleMap/RecoveryStatePill.tsx) | — | 28 |

## Web · nav

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/nav/BackButton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/nav/BackButton.tsx) | — | 68 |
| [src/components/nav/BottomNav.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/nav/BottomNav.tsx) | Small type, Muted, Hex | 213 |

## Web · owner

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/owner/AtRiskList.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/owner/AtRiskList.tsx) | Small type, Muted | 141 |
| [src/components/owner/DemoVideoUploader.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/owner/DemoVideoUploader.tsx) | Small type, Muted, Input, Motion | 198 |
| [src/components/owner/LiveActivityStrip.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/owner/LiveActivityStrip.tsx) | Small type, Muted | 138 |
| [src/components/owner/MetricCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/owner/MetricCard.tsx) | Muted, Motion | 74 |
| [src/components/owner/PeakHoursGrid.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/owner/PeakHoursGrid.tsx) | Small type, Muted, Hex, Table | 77 |
| [src/components/owner/SessionsHourlyChart.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/owner/SessionsHourlyChart.tsx) | Small type, Muted, Motion | 81 |
| [src/components/owner/SetupChecklist.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/owner/SetupChecklist.tsx) | Muted | 167 |
| [src/components/owner/TrialCountdownBanner.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/owner/TrialCountdownBanner.tsx) | — | 64 |

## Web · profile

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/(member)/profile/components/ProfilePageSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/profile/components/ProfilePageSkeleton.tsx) | — | 16 |

## Web · program

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/(member)/program/components/DayCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/program/components/DayCard.tsx) | Small type, Muted, Hex | 139 |
| [src/app/(member)/program/components/EmptyProgramState.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/program/components/EmptyProgramState.tsx) | — | 46 |
| [src/app/(member)/program/components/ProgramHeader.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/program/components/ProgramHeader.tsx) | Muted, Hex, Motion | 193 |
| [src/app/(member)/program/components/ProgramPageSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/program/components/ProgramPageSkeleton.tsx) | — | 15 |

## Web · progress

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/(member)/progress/components/ProgressPageSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/progress/components/ProgressPageSkeleton.tsx) | — | 14 |

## Web · readiness

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/readiness/ReadinessArc.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/readiness/ReadinessArc.tsx) | Motion | 79 |
| [src/components/readiness/ReadinessContextBanner.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/readiness/ReadinessContextBanner.tsx) | — | 68 |
| [src/components/readiness/ReadinessDot.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/readiness/ReadinessDot.tsx) | Motion | 23 |
| [src/components/readiness/ReadinessIndicator.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/readiness/ReadinessIndicator.tsx) | — | 48 |

## Web · scan

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/scan/DayCompleteRitual.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/DayCompleteRitual.tsx) | Dialog | 188 |
| [src/components/scan/GoalProgressMiniBar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/GoalProgressMiniBar.tsx) | Small type, Motion | 47 |
| [src/components/scan/MachineDemo.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/MachineDemo.tsx) | Small type, Muted | 96 |
| [src/components/scan/MachineGoalContextCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/MachineGoalContextCard.tsx) | Small type, Hex | 112 |
| [src/components/scan/MachineLBEntry.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/MachineLBEntry.tsx) | Small type, Hex | 107 |
| [src/components/scan/MachineLeaderboard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/MachineLeaderboard.tsx) | Small type, Muted | 104 |
| [src/components/scan/PRBottomSheet.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/PRBottomSheet.tsx) | Muted, Motion | 214 |
| [src/components/scan/ProgressiveSetForm.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/ProgressiveSetForm.tsx) | — | 416 |
| [src/components/scan/RollingNumber.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/RollingNumber.tsx) | Input | 255 |
| [src/components/scan/ScanPulse.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/ScanPulse.tsx) | — | 65 |
| [src/components/scan/StepDot.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/scan/StepDot.tsx) | — | 14 |

## Web · shared

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/app/components/AnimatedNumber.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/components/AnimatedNumber.tsx) | — | 47 |
| [src/app/components/AnimatedPage.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/components/AnimatedPage.tsx) | — | 9 |
| [src/app/components/PageHeader.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/components/PageHeader.tsx) | — | 29 |
| [src/app/components/StatCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/components/StatCard.tsx) | Muted | 74 |
| [src/components/AppShell.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/AppShell.tsx) | — | 49 |
| [src/components/AuthGate.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/AuthGate.tsx) | Motion | 155 |
| [src/components/MemberAuthGate.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/MemberAuthGate.tsx) | — | 44 |
| [src/components/TrainerSidebar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/TrainerSidebar.tsx) | Small type, Muted, Motion | 102 |

## Web · skeleton

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/skeleton/SkeletonCard.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeleton/SkeletonCard.tsx) | — | 26 |
| [src/components/skeleton/SkeletonCircle.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeleton/SkeletonCircle.tsx) | — | 15 |
| [src/components/skeleton/SkeletonGate.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeleton/SkeletonGate.tsx) | Motion | 28 |
| [src/components/skeleton/SkeletonLine.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeleton/SkeletonLine.tsx) | — | 16 |

## Web · skeletons

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/skeletons/FeedSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeletons/FeedSkeleton.tsx) | — | 38 |
| [src/components/skeletons/LeaderboardSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeletons/LeaderboardSkeleton.tsx) | — | 42 |
| [src/components/skeletons/MachineSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeletons/MachineSkeleton.tsx) | — | 48 |
| [src/components/skeletons/Skeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeletons/Skeleton.tsx) | — | 35 |
| [src/components/skeletons/TrainerMemberSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeletons/TrainerMemberSkeleton.tsx) | — | 42 |
| [src/components/skeletons/WorkoutSkeleton.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/skeletons/WorkoutSkeleton.tsx) | — | 64 |

## Web · trainer

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/trainer/MemberMessagesTab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/trainer/MemberMessagesTab.tsx) | — | 36 |
| [src/components/trainer/MemberNotesTab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/trainer/MemberNotesTab.tsx) | Small type, Muted, Hex, Input | 279 |
| [src/components/trainer/MemberOverviewTab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/trainer/MemberOverviewTab.tsx) | Small type, Muted | 154 |
| [src/components/trainer/MemberProgramTab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/trainer/MemberProgramTab.tsx) | Small type, Muted, Hex, Input, Motion | 334 |
| [src/components/trainer/MemberSessionsTab.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/trainer/MemberSessionsTab.tsx) | Muted, Table | 136 |
| [src/components/trainer/MessageInput.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/trainer/MessageInput.tsx) | Input | 67 |
| [src/components/trainer/MessageThread.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/trainer/MessageThread.tsx) | Small type, Muted | 80 |

## Web · ui

| File | Review signals | Lines |
| --- | --- | ---: |
| [src/components/ui/MemberAvatar.tsx](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/components/ui/MemberAvatar.tsx) | Hex | 177 |

## Foundations

- [web-admin/src/app/globals.css](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/globals.css)
- [web-admin/src/app/page.module.css](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/page.module.css)
- [web-admin/src/app/sidebar.module.css](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/sidebar.module.css)
- [web-admin/src/styles/animations.css](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/styles/animations.css)
- [web-admin/src/styles/scan-flow.css](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/styles/scan-flow.css)
- [web-admin/src/styles/tokens.css](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/styles/tokens.css)
- [mobile/src/theme/colors.ts](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/theme/colors.ts)
- [mobile/src/theme/spacing.ts](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/theme/spacing.ts)
- [mobile/src/theme/typography.ts](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/src/theme/typography.ts)
