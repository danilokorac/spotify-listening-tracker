package com.spotifytracker.backend.spotify.account.service;

import com.spotifytracker.backend.spotify.account.entity.SpotifyToken;
import com.spotifytracker.backend.spotify.account.repository.SpotifyTokenRepository;
import com.spotifytracker.backend.spotify.auth.config.SpotifyProperties;
import com.spotifytracker.backend.spotify.auth.dto.SpotifyTokenResponse;
import com.spotifytracker.backend.spotify.client.SpotifyApiClient;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SpotifyTokenService {

  private final SpotifyTokenRepository spotifyTokenRepository;
  private final SpotifyApiClient spotifyApiClient;
  private final SpotifyProperties spotifyProperties;

  @Transactional
  public String getValidAccessToken(UUID accountUuid) {
    SpotifyToken spotifyToken =
        spotifyTokenRepository
            .findBySpotifyAccountUuid(accountUuid)
            .orElseThrow(
                () ->
                    new IllegalArgumentException(
                        "Spotify token not found for account: " + accountUuid));

    if (isTokenValid(spotifyToken)) {
      return spotifyToken.getAccessToken();
    }

    SpotifyTokenResponse refreshedToken =
        spotifyApiClient.refreshToken(
            spotifyToken.getRefreshToken(),
            spotifyProperties.getClientId(),
            spotifyProperties.getClientSecret());

    spotifyToken.setAccessToken(refreshedToken.getAccessToken());
    spotifyToken.setAccessTokenExpiresAt(
        LocalDateTime.now().plusSeconds(refreshedToken.getExpiresIn()));

    if (refreshedToken.getRefreshToken() != null && !refreshedToken.getRefreshToken().isBlank()) {
      spotifyToken.setRefreshToken(refreshedToken.getRefreshToken());
    }

    spotifyTokenRepository.save(spotifyToken);

    return spotifyToken.getAccessToken();
  }

  private boolean isTokenValid(SpotifyToken spotifyToken) {
    return spotifyToken.getAccessTokenExpiresAt() != null
        && spotifyToken.getAccessTokenExpiresAt().isAfter(LocalDateTime.now().plusMinutes(1));
  }
}
