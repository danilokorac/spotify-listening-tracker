package com.spotifytracker.backend.spotify.playback.service;

import com.spotifytracker.backend.spotify.playback.dto.PlaybackSyncResultDto;
import java.util.UUID;
import java.util.concurrent.locks.ReentrantLock;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** Runs one sync at a time, so manual and scheduled syncs cannot insert the same plays twice. */
@Component
@RequiredArgsConstructor
public class PlaybackSyncCoordinator {

  private final SpotifyPlaybackSyncService syncService;
  private final ArtworkService artworkService;
  private final ReentrantLock lock = new ReentrantLock();

  public PlaybackSyncResultDto sync(UUID accountUuid) {
    PlaybackSyncResultDto result;

    lock.lock();
    try {
      result = syncService.syncRecentlyPlayed(accountUuid);
    } finally {
      lock.unlock();
    }

    artworkService.fillMissingArtwork(accountUuid);
    return result;
  }
}
