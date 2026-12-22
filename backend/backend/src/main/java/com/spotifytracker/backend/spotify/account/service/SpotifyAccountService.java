package com.spotifytracker.backend.spotify.account.service;

import com.spotifytracker.backend.common.error.ResourceNotFoundException;
import com.spotifytracker.backend.spotify.account.dto.SpotifyAccountDto;
import com.spotifytracker.backend.spotify.account.entity.SpotifyAccount;
import com.spotifytracker.backend.spotify.account.repository.SpotifyAccountRepository;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SpotifyAccountService {

  private final SpotifyAccountRepository spotifyAccountRepository;
  private final PlayedTrackRepository playedTrackRepository;

  public SpotifyAccountDto getAccount(UUID accountUuid) {
    SpotifyAccount account =
        spotifyAccountRepository
            .findById(accountUuid)
            .orElseThrow(
                () -> new ResourceNotFoundException("Spotify account not found: " + accountUuid));

    LocalDateTime trackingSince =
        playedTrackRepository
            .findFirstBySpotifyAccountUuidOrderByPlayedAtAsc(accountUuid)
            .map(playedTrack -> playedTrack.getPlayedAt())
            .orElse(null);

    return new SpotifyAccountDto(
        account.getUuid(),
        account.getSpotifyUserId(),
        account.getDisplayName(),
        account.getEmail(),
        account.isActive(),
        trackingSince,
        account.getLastSyncedAt());
  }

  public void disconnect(UUID accountUuid) {
    SpotifyAccount account =
        spotifyAccountRepository
            .findById(accountUuid)
            .orElseThrow(
                () -> new ResourceNotFoundException("Spotify account not found: " + accountUuid));

    account.setActive(false);
    spotifyAccountRepository.save(account);
  }
}
