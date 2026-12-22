package com.spotifytracker.backend.spotify.playback.controller;

import com.spotifytracker.backend.spotify.playback.dto.PlaybackSyncResultDto;
import com.spotifytracker.backend.spotify.playback.service.PlaybackSyncCoordinator;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/spotify/playback")
@RequiredArgsConstructor
public class SpotifyPlaybackController {

  private final PlaybackSyncCoordinator syncCoordinator;

  @PostMapping("/sync")
  public PlaybackSyncResultDto syncRecentlyPlayed(@RequestParam UUID accountUuid) {
    return syncCoordinator.sync(accountUuid);
  }
}
