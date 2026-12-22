package com.spotifytracker.backend.spotify.playback.service;

import com.spotifytracker.backend.spotify.account.entity.SpotifyAccount;
import com.spotifytracker.backend.spotify.account.repository.SpotifyAccountRepository;
import com.spotifytracker.backend.spotify.playback.dto.PlaybackSyncResultDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Spotify only exposes the last 50 plays, so history is lost unless it is fetched regularly. */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty("app.sync.enabled")
public class PlaybackSyncScheduler {

  private final SpotifyAccountRepository spotifyAccountRepository;
  private final PlaybackSyncCoordinator syncCoordinator;

  @Scheduled(initialDelayString = "PT5S", fixedDelayString = "${app.sync.interval}")
  public void syncActiveAccounts() {
    for (SpotifyAccount account : spotifyAccountRepository.findAllByActiveTrue()) {
      try {
        PlaybackSyncResultDto result = syncCoordinator.sync(account.getUuid());
        log.info("Synced account {}: {} new plays", account.getUuid(), result.insertedCount());
      } catch (RuntimeException exception) {
        log.warn("Sync failed for account {}: {}", account.getUuid(), exception.getMessage());
      }
    }
  }
}
