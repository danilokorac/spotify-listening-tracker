package com.spotifytracker.backend.spotify.stats.dto;

import java.time.LocalDate;

public record CalendarDayDto(LocalDate date, long totalMinutes, long totalPlays) {}
