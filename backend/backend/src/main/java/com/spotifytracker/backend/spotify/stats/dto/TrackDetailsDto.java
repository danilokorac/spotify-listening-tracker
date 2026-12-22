package com.spotifytracker.backend.spotify.stats.dto;

public record TrackDetailsDto(
    String spotifyTrackId,
    String trackName,
    String spotifyArtistId,
    String artistName,
    String albumName,
    String imageUrl,
    long durationMs,
    ListeningTotalsDto totals,
    TimelineResponseDto timeline) {}
