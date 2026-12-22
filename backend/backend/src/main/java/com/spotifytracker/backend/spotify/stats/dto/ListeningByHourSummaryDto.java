package com.spotifytracker.backend.spotify.stats.dto;

public record ListeningByHourSummaryDto(
    long totalMinutes,
    long averageMinutesPerActiveHour,
    int peakHour,
    String peakHourLabel,
    long peakHourMinutes) {}
