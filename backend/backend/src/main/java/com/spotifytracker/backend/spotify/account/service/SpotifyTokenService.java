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
import org.springframework.web.client.HttpClientErrorException;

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
            .orElseThrow(SpotifyReconnectRequiredException::new);

    if (isTokenValid(spotifyToken)) {
      return spotifyToken.getAccessToken();
    }

    SpotifyTokenResponse refreshedToken = refresh(spotifyToken);

    spotifyToken.setAccessToken(refreshedToken.getAccessToken());
    spotifyToken.setAccessTokenExpiresAt(
        LocalDateTime.now().plusSeconds(refreshedToken.getExpiresIn()));

    if (refreshedToken.getRefreshToken() != null && !refreshedToken.getRefreshToken().isBlank()) {
      spotifyToken.setRefreshToken(refreshedToken.getRefreshToken());
    }

    spotifyTokenRepository.save(spotifyToken);

    return spotifyToken.getAccessToken();
  }

  private SpotifyTokenResponse refresh(SpotifyToken spotifyToken) {
    try {
      return spotifyApiClient.refreshToken(
          spotifyToken.getRefreshToken(),
          spotifyProperties.getClientId(),
          spotifyProperties.getClientSecret());
    } catch (HttpClientErrorException.BadRequest exception) {
      if (exception.getResponseBodyAsString().contains("invalid_grant")) {
        throw new SpotifyReconnectRequiredException();
      }
      throw exception;
    }
  }

  private boolean isTokenValid(SpotifyToken spotifyToken) {
    return spotifyToken.getAccessTokenExpiresAt() != null
        && spotifyToken.getAccessTokenExpiresAt().isAfter(LocalDateTime.now().plusMinutes(1));
  }
}
