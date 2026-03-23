package com.spotifytracker.backend.spotify.stats.dto;

public record ListeningHourPointDto(
    int hour, String label, long totalMinutes, long totalPlays, boolean peak) {}
