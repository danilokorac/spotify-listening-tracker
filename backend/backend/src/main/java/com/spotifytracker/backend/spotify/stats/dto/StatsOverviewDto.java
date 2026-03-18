package com.spotifytracker.backend.spotify.stats.dto;

public record StatsOverviewDto(
        long totalMinutes,
        double totalHours,
        double totalDays,
        long totalPlays
) {
}