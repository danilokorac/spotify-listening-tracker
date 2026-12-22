package com.spotifytracker.backend.spotify.stats.dto;

import java.time.LocalDateTime;

public record RecentPlayDto(
    String spotifyTrackId,
    String trackName,
    String artistName,
    String imageUrl,
    LocalDateTime playedAt) {}
