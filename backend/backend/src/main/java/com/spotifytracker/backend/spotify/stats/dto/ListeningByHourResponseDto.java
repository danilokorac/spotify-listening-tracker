package com.spotifytracker.backend.spotify.stats.dto;

import java.util.List;

public record ListeningByHourResponseDto(
    List<ListeningHourPointDto> points, ListeningByHourSummaryDto summary) {}
