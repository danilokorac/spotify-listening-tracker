package com.spotifytracker.backend.spotify.client;

import com.spotifytracker.backend.spotify.artist.dto.SpotifyArtistDetailsDto;
import com.spotifytracker.backend.spotify.auth.dto.SpotifyProfileResponse;
import com.spotifytracker.backend.spotify.auth.dto.SpotifyTokenResponse;
import com.spotifytracker.backend.spotify.playback.dto.SpotifyRecentlyPlayedResponse;
import com.spotifytracker.backend.spotify.playback.dto.SpotifyTrackDto;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class SpotifyApiClient {

  private final RestClient restClient =
      RestClient.builder().requestFactory(createRequestFactory()).build();

  private static SimpleClientHttpRequestFactory createRequestFactory() {
    SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
    factory.setConnectTimeout(Duration.ofSeconds(5));
    factory.setReadTimeout(Duration.ofSeconds(15));
    return factory;
  }

  public SpotifyTokenResponse exchangeCodeForToken(
      String code, String clientId, String clientSecret, String redirectUri) {
    String body =
        "grant_type=authorization_code"
            + "&code="
            + encode(code)
            + "&redirect_uri="
            + encode(redirectUri);

    return restClient
        .post()
        .uri("https://accounts.spotify.com/api/token")
        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
        .headers(headers -> headers.setBasicAuth(clientId, clientSecret))
        .body(body)
        .retrieve()
        .body(SpotifyTokenResponse.class);
  }

  public SpotifyTokenResponse refreshToken(
      String refreshToken, String clientId, String clientSecret) {
    String body = "grant_type=refresh_token" + "&refresh_token=" + encode(refreshToken);

    return restClient
        .post()
        .uri("https://accounts.spotify.com/api/token")
        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
        .headers(headers -> headers.setBasicAuth(clientId, clientSecret))
        .body(body)
        .retrieve()
        .body(SpotifyTokenResponse.class);
  }

  public SpotifyProfileResponse getCurrentUserProfile(String accessToken) {
    return restClient
        .get()
        .uri("https://api.spotify.com/v1/me")
        .headers(headers -> headers.setBearerAuth(accessToken))
        .retrieve()
        .body(SpotifyProfileResponse.class);
  }

  public SpotifyRecentlyPlayedResponse getRecentlyPlayed(String accessToken) {
    return restClient
        .get()
        .uri("https://api.spotify.com/v1/me/player/recently-played?limit=50")
        .headers(headers -> headers.setBearerAuth(accessToken))
        .retrieve()
        .body(SpotifyRecentlyPlayedResponse.class);
  }

  public SpotifyArtistDetailsDto getArtist(String accessToken, String artistId) {
    return restClient
        .get()
        .uri("https://api.spotify.com/v1/artists/{id}", artistId)
        .headers(headers -> headers.setBearerAuth(accessToken))
        .retrieve()
        .body(SpotifyArtistDetailsDto.class);
  }

  public SpotifyTrackDto getTrack(String accessToken, String trackId) {
    return restClient
        .get()
        .uri("https://api.spotify.com/v1/tracks/{id}", trackId)
        .headers(headers -> headers.setBearerAuth(accessToken))
        .retrieve()
        .body(SpotifyTrackDto.class);
  }

  private String encode(String value) {
    return URLEncoder.encode(value, StandardCharsets.UTF_8);
  }
}
