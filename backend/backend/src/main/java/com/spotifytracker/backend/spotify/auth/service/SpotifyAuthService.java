package com.spotifytracker.backend.spotify.auth.service;

import com.spotifytracker.backend.spotify.account.entity.SpotifyAccount;
import com.spotifytracker.backend.spotify.account.entity.SpotifyToken;
import com.spotifytracker.backend.spotify.account.repository.SpotifyAccountRepository;
import com.spotifytracker.backend.spotify.account.repository.SpotifyTokenRepository;
import com.spotifytracker.backend.spotify.auth.config.SpotifyProperties;
import com.spotifytracker.backend.spotify.auth.dto.SpotifyAuthResultDto;
import com.spotifytracker.backend.spotify.auth.dto.SpotifyProfileResponse;
import com.spotifytracker.backend.spotify.auth.dto.SpotifyTokenResponse;
import com.spotifytracker.backend.spotify.client.SpotifyApiClient;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SpotifyAuthService {

  private final SpotifyProperties spotifyProperties;
  private final SpotifyApiClient spotifyApiClient;
  private final SpotifyAccountRepository spotifyAccountRepository;
  private final SpotifyTokenRepository spotifyTokenRepository;

  public String buildAuthorizationUrl(String state) {
    return "https://accounts.spotify.com/authorize"
        + "?client_id="
        + encode(spotifyProperties.getClientId())
        + "&response_type=code"
        + "&redirect_uri="
        + encode(spotifyProperties.getRedirectUri())
        + "&scope="
        + encode(spotifyProperties.getScopes())
        + "&state="
        + encode(state);
  }

  @Transactional
  public SpotifyAuthResultDto authenticate(String code) {
    SpotifyTokenResponse tokenResponse =
        spotifyApiClient.exchangeCodeForToken(
            code,
            spotifyProperties.getClientId(),
            spotifyProperties.getClientSecret(),
            spotifyProperties.getRedirectUri());

    SpotifyProfileResponse profile =
        spotifyApiClient.getCurrentUserProfile(tokenResponse.getAccessToken());

    SpotifyAccount account =
        spotifyAccountRepository
            .findBySpotifyUserId(profile.getId())
            .orElseGet(SpotifyAccount::new);

    account.setSpotifyUserId(profile.getId());
    account.setDisplayName(
        profile.getDisplayName() != null ? profile.getDisplayName() : profile.getId());
    account.setEmail(profile.getEmail());
    account.setActive(true);

    account = spotifyAccountRepository.save(account);

    Optional<SpotifyToken> existingTokenOpt =
        spotifyTokenRepository.findBySpotifyAccountUuid(account.getUuid());

    SpotifyToken spotifyToken = existingTokenOpt.orElseGet(SpotifyToken::new);
    spotifyToken.setSpotifyAccount(account);
    spotifyToken.setAccessToken(tokenResponse.getAccessToken());

    if (tokenResponse.getRefreshToken() != null && !tokenResponse.getRefreshToken().isBlank()) {
      spotifyToken.setRefreshToken(tokenResponse.getRefreshToken());
    }

    spotifyToken.setAccessTokenExpiresAt(
        LocalDateTime.now().plusSeconds(tokenResponse.getExpiresIn()));
    spotifyTokenRepository.save(spotifyToken);

    return new SpotifyAuthResultDto(
        account.getUuid(), account.getSpotifyUserId(), account.getDisplayName());
  }

  private String encode(String value) {
    return URLEncoder.encode(value, StandardCharsets.UTF_8);
  }
}
