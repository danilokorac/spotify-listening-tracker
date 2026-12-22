package com.spotifytracker.backend.spotify.account.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public record SpotifyAccountDto(
    UUID uuid,
    String spotifyUserId,
    String displayName,
    String email,
    boolean active,
    LocalDateTime trackingSince,
    LocalDateTime lastSyncedAt) {}
