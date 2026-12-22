package com.spotifytracker.backend.spotify.artist.service;

import com.spotifytracker.backend.spotify.account.service.SpotifyTokenService;
import com.spotifytracker.backend.spotify.artist.dto.SpotifyArtistDetailsDto;
import com.spotifytracker.backend.spotify.artist.entity.SpotifyArtistMetadata;
import com.spotifytracker.backend.spotify.artist.repository.SpotifyArtistMetadataRepository;
import com.spotifytracker.backend.spotify.client.SpotifyApiClient;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SpotifyArtistMetadataService {

  private static final long CACHE_DAYS = 30;

  private final SpotifyArtistMetadataRepository spotifyArtistMetadataRepository;
  private final SpotifyTokenService spotifyTokenService;
  private final SpotifyApiClient spotifyApiClient;

  @Transactional
  public List<String> getGenresForArtist(
      UUID accountUuid, String spotifyArtistId, String fallbackArtistName) {
    if (spotifyArtistId == null || spotifyArtistId.isBlank()) {
      return Collections.emptyList();
    }

    SpotifyArtistMetadata cached =
        spotifyArtistMetadataRepository.findBySpotifyArtistId(spotifyArtistId).orElse(null);

    if (cached != null
        && isFresh(cached)
        && cached.getGenres() != null
        && !cached.getGenres().isBlank()) {
      return parseGenres(cached.getGenres());
    }

    String accessToken = spotifyTokenService.getValidAccessToken(accountUuid);
    SpotifyArtistDetailsDto artistDetails =
        spotifyApiClient.getArtist(accessToken, spotifyArtistId);

    SpotifyArtistMetadata metadata = cached != null ? cached : new SpotifyArtistMetadata();
    metadata.setSpotifyArtistId(artistDetails.getId());
    metadata.setArtistName(
        artistDetails.getName() != null && !artistDetails.getName().isBlank()
            ? artistDetails.getName()
            : fallbackArtistName);

    List<String> genres =
        artistDetails.getGenres() != null ? artistDetails.getGenres() : Collections.emptyList();

    metadata.setGenres(joinGenres(genres));
    metadata.setLastFetchedAt(LocalDateTime.now());

    spotifyArtistMetadataRepository.save(metadata);

    return genres;
  }

  private boolean isFresh(SpotifyArtistMetadata metadata) {
    return metadata.getLastFetchedAt() != null
        && metadata.getLastFetchedAt().isAfter(LocalDateTime.now().minusDays(CACHE_DAYS));
  }

  private String joinGenres(List<String> genres) {
    if (genres == null || genres.isEmpty()) {
      return "";
    }

    return String.join(",", genres);
  }

  private List<String> parseGenres(String genres) {
    if (genres == null || genres.isBlank()) {
      return Collections.emptyList();
    }

    return Arrays.stream(genres.split(","))
        .map(String::trim)
        .filter(value -> !value.isBlank())
        .toList();
  }
}
