package com.spotifytracker.backend.spotify.stats.dto;

public record TopArtistDto(
        String artistName,
        long playCount,
        long totalMinutes
) {
}