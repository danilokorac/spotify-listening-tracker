package com.spotifytracker.backend.spotify.stats.dto;

public record TopGenreDto(String genre, long playCount, long totalMinutes) {}
