package com.spotifytracker.backend.spotify.playback.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class SpotifyRecentlyPlayedItemDto {

  private SpotifyTrackDto track;

  @JsonProperty("played_at")
  private String playedAt;
}
