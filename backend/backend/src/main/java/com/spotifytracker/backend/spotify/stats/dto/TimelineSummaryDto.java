package com.spotifytracker.backend.spotify.stats.dto;

public record TimelineSummaryDto(
    long totalMinutes,
    long averageMinutes,
    String bestPeriodLabel,
    long bestPeriodMinutes,
    Long previousPeriodMinutes,
    Double changePercent) {}
