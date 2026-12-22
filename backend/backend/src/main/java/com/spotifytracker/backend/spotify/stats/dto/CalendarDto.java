package com.spotifytracker.backend.spotify.stats.dto;

import java.util.List;

/** Days without plays are left out. Streaks cover the whole history, not only this year. */
public record CalendarDto(
    int year,
    List<Integer> availableYears,
    List<CalendarDayDto> days,
    int currentStreak,
    int longestStreak) {}
