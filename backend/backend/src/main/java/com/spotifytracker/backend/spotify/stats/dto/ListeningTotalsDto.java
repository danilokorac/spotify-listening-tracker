package com.spotifytracker.backend.spotify.stats.dto;

import java.time.LocalDateTime;

/** Rank is the place by play count in the chosen period; null when there were no plays. */
public record ListeningTotalsDto(
    long totalPlays,
    long totalMinutes,
    Long rank,
    LocalDateTime firstPlayedAt,
    LocalDateTime lastPlayedAt) {}
