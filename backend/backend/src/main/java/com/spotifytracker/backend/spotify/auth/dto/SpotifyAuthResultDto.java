package com.spotifytracker.backend.spotify.auth.dto;

import java.util.UUID;

public record SpotifyAuthResultDto(UUID accountUuid, String spotifyUserId, String displayName) {}
