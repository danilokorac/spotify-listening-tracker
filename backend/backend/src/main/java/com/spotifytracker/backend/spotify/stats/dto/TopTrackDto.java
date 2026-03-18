package com.spotifytracker.backend.spotify.stats.dto;

public record TopTrackDto(
        String spotifyTrackId,
        String trackName,
        String artistName,
        long playCount,
        long totalMinutes
) {
}