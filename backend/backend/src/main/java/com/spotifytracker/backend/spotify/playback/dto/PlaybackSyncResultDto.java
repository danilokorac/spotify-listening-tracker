package com.spotifytracker.backend.spotify.playback.dto;

public record PlaybackSyncResultDto(
    int fetchedCount, int insertedCount, int skippedCount, String syncedAt) {}
