package com.spotifytracker.backend.spotify.stats.dto;

public record TimelinePointDto(
        String label,
        long totalMinutes,
        long totalPlays
) {
}