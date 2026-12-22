package com.spotifytracker.backend.spotify.playback.service;

import com.spotifytracker.backend.spotify.account.service.SpotifyTokenService;
import com.spotifytracker.backend.spotify.artist.entity.SpotifyArtistMetadata;
import com.spotifytracker.backend.spotify.artist.repository.SpotifyArtistMetadataRepository;
import com.spotifytracker.backend.spotify.client.SpotifyApiClient;
import com.spotifytracker.backend.spotify.client.SpotifyImageDto;
import com.spotifytracker.backend.spotify.playback.dto.SpotifyTrackDto;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository.ArtistReference;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Limit;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;

/** Fills in missing album covers and artist photos, most played first. */
@Slf4j
@Service
@RequiredArgsConstructor
public class ArtworkService {

  /** Keeps each run small so that a large history does not hit Spotify's rate limit. */
  private static final Limit BATCH = Limit.of(40);

  private static final String NO_IMAGE = "";

  private final PlayedTrackRepository playedTrackRepository;
  private final SpotifyArtistMetadataRepository artistMetadataRepository;
  private final SpotifyTokenService spotifyTokenService;
  private final SpotifyApiClient spotifyApiClient;

  /** Synchronized so that overlapping runs do not look up the same images twice. */
  @Async
  public synchronized void fillMissingArtwork(UUID accountUuid) {
    try {
      fillNextBatch(accountUuid);
    } catch (RuntimeException exception) {
      log.warn("Artwork lookup stopped for {}: {}", accountUuid, exception.getMessage());
    }
  }

  private void fillNextBatch(UUID accountUuid) {
    List<ArtistReference> artists =
        playedTrackRepository.findArtistsWithoutArtwork(accountUuid, BATCH);
    List<String> trackIds = playedTrackRepository.findTrackIdsWithoutArtwork(accountUuid, BATCH);

    if (artists.isEmpty() && trackIds.isEmpty()) {
      return;
    }

    String accessToken = spotifyTokenService.getValidAccessToken(accountUuid);

    for (ArtistReference artist : artists) {
      saveArtistImage(artist, fetchArtistImage(accessToken, artist.getArtistId()));
    }

    for (String trackId : trackIds) {
      playedTrackRepository.setMissingArtwork(trackId, fetchTrackImage(accessToken, trackId));
    }
  }

  private String fetchArtistImage(String accessToken, String artistId) {
    try {
      return orNoImage(
          SpotifyImageDto.pickUrl(spotifyApiClient.getArtist(accessToken, artistId).getImages()));
    } catch (HttpClientErrorException.NotFound exception) {
      return NO_IMAGE;
    }
  }

  private String fetchTrackImage(String accessToken, String trackId) {
    try {
      SpotifyTrackDto track = spotifyApiClient.getTrack(accessToken, trackId);
      return track.getAlbum() == null
          ? NO_IMAGE
          : orNoImage(SpotifyImageDto.pickUrl(track.getAlbum().getImages()));
    } catch (HttpClientErrorException.NotFound exception) {
      return NO_IMAGE;
    }
  }

  private void saveArtistImage(ArtistReference artist, String imageUrl) {
    SpotifyArtistMetadata metadata =
        artistMetadataRepository
            .findBySpotifyArtistId(artist.getArtistId())
            .orElseGet(SpotifyArtistMetadata::new);
    metadata.setSpotifyArtistId(artist.getArtistId());
    if (metadata.getArtistName() == null) {
      metadata.setArtistName(artist.getArtistName());
    }
    metadata.setImageUrl(imageUrl);
    artistMetadataRepository.save(metadata);
  }

  private String orNoImage(String url) {
    return url != null ? url : NO_IMAGE;
  }
}
