package com.spotifytracker.backend.spotify.playback.service;

import com.spotifytracker.backend.common.error.ResourceNotFoundException;
import com.spotifytracker.backend.spotify.account.entity.SpotifyAccount;
import com.spotifytracker.backend.spotify.account.repository.SpotifyAccountRepository;
import com.spotifytracker.backend.spotify.account.service.SpotifyTokenService;
import com.spotifytracker.backend.spotify.client.SpotifyApiClient;
import com.spotifytracker.backend.spotify.client.SpotifyImageDto;
import com.spotifytracker.backend.spotify.playback.dto.PlaybackSyncResultDto;
import com.spotifytracker.backend.spotify.playback.dto.SpotifyArtistDto;
import com.spotifytracker.backend.spotify.playback.dto.SpotifyRecentlyPlayedItemDto;
import com.spotifytracker.backend.spotify.playback.dto.SpotifyRecentlyPlayedResponse;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SpotifyPlaybackSyncService {

  private final SpotifyAccountRepository spotifyAccountRepository;
  private final PlayedTrackRepository playedTrackRepository;
  private final SpotifyTokenService spotifyTokenService;
  private final SpotifyApiClient spotifyApiClient;

  @Transactional
  public PlaybackSyncResultDto syncRecentlyPlayed(UUID accountUuid) {
    SpotifyAccount spotifyAccount =
        spotifyAccountRepository
            .findById(accountUuid)
            .orElseThrow(
                () -> new ResourceNotFoundException("Spotify account not found: " + accountUuid));

    String accessToken = spotifyTokenService.getValidAccessToken(accountUuid);

    SpotifyRecentlyPlayedResponse response = spotifyApiClient.getRecentlyPlayed(accessToken);
    List<SpotifyRecentlyPlayedItemDto> items = response.getItems();

    if (items == null || items.isEmpty()) {
      LocalDateTime now = LocalDateTime.now();
      spotifyAccount.setLastSyncedAt(now);
      spotifyAccountRepository.save(spotifyAccount);

      return new PlaybackSyncResultDto(0, 0, 0, now.toString());
    }

    int fetchedCount = items.size();
    int insertedCount = 0;
    int skippedCount = 0;

    for (SpotifyRecentlyPlayedItemDto item : items) {
      if (item.getTrack() == null
          || item.getTrack().getId() == null
          || item.getPlayedAt() == null) {
        skippedCount++;
        continue;
      }

      LocalDateTime playedAt =
          LocalDateTime.ofInstant(Instant.parse(item.getPlayedAt()), ZoneId.systemDefault());

      boolean alreadyExists =
          playedTrackRepository.existsBySpotifyAccountUuidAndSpotifyTrackIdAndPlayedAt(
              accountUuid, item.getTrack().getId(), playedAt);

      if (alreadyExists) {
        skippedCount++;
        continue;
      }

      PlayedTrack playedTrack = new PlayedTrack();
      playedTrack.setSpotifyAccount(spotifyAccount);
      playedTrack.setSpotifyTrackId(item.getTrack().getId());
      playedTrack.setSpotifyArtistId(extractArtistId(item.getTrack().getArtists()));
      playedTrack.setTrackName(item.getTrack().getName());
      playedTrack.setArtistName(extractArtistName(item.getTrack().getArtists()));
      playedTrack.setAlbumName(
          item.getTrack().getAlbum() != null ? item.getTrack().getAlbum().getName() : null);
      playedTrack.setAlbumImageUrl(
          item.getTrack().getAlbum() != null
              ? SpotifyImageDto.pickUrl(item.getTrack().getAlbum().getImages())
              : null);
      playedTrack.setDurationMs(item.getTrack().getDurationMs());
      playedTrack.setPlayedAt(playedAt);

      playedTrackRepository.save(playedTrack);
      insertedCount++;
    }

    LocalDateTime now = LocalDateTime.now();
    spotifyAccount.setLastSyncedAt(now);
    spotifyAccountRepository.save(spotifyAccount);

    return new PlaybackSyncResultDto(fetchedCount, insertedCount, skippedCount, now.toString());
  }

  private String extractArtistName(List<SpotifyArtistDto> artists) {
    if (artists == null || artists.isEmpty()) {
      return "Unknown Artist";
    }

    return artists.stream()
        .map(SpotifyArtistDto::getName)
        .filter(name -> name != null && !name.isBlank())
        .findFirst()
        .orElse("Unknown Artist");
  }

  private String extractArtistId(List<SpotifyArtistDto> artists) {
    if (artists == null || artists.isEmpty()) {
      return null;
    }

    return artists.stream()
        .map(SpotifyArtistDto::getId)
        .filter(id -> id != null && !id.isBlank())
        .findFirst()
        .orElse(null);
  }
}
