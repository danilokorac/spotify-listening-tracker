package com.spotifytracker.backend.spotify.stats.dto;

/** changePercent compares with the preceding window of equal length; null when not comparable. */
public record StatsOverviewDto(
    long totalMinutes,
    long totalPlays,
    long uniqueArtists,
    long uniqueTracks,
    long activeDays,
    long averageMinutesPerActiveDay,
    Double changePercent) {}
