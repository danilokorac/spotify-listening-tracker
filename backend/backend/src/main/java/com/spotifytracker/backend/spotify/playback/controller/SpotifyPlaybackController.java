package com.spotifytracker.backend.spotify.playback.controller;

import com.spotifytracker.backend.spotify.playback.dto.PlaybackSyncResultDto;
import com.spotifytracker.backend.spotify.playback.service.SpotifyPlaybackSyncService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/spotify/playback")
@RequiredArgsConstructor
public class SpotifyPlaybackController {

  private final SpotifyPlaybackSyncService spotifyPlaybackSyncService;

  @PostMapping("/sync")
  public PlaybackSyncResultDto syncRecentlyPlayed(@RequestParam UUID accountUuid) {
    return spotifyPlaybackSyncService.syncRecentlyPlayed(accountUuid);
  }
}
