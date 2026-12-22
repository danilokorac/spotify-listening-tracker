package com.spotifytracker.backend.spotify.stats.dto;

import java.util.List;

public record TimelineResponseDto(List<TimelinePointDto> points, TimelineSummaryDto summary) {}
