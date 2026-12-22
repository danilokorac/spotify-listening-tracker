package com.spotifytracker.backend.spotify.stats.dto;

import java.util.List;

/** Summary of one month or one year. newArtists is null when tracking started in this period. */
public record WrappedDto(
    int year,
    Integer month,
    long totalMinutes,
    long totalPlays,
    long uniqueTracks,
    long uniqueArtists,
    Long newArtists,
    long activeDays,
    int longestStreak,
    CalendarDayDto bestDay,
    int peakHour,
    List<TopTrackDto> topTracks,
    List<TopArtistDto> topArtists) {}
