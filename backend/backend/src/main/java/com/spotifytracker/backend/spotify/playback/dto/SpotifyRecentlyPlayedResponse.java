package com.spotifytracker.backend.spotify.playback.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import lombok.Data;

@Data
public class SpotifyRecentlyPlayedResponse {

  private List<SpotifyRecentlyPlayedItemDto> items;

  private String next;

  private Integer limit;

  private String href;

  @JsonProperty("cursors")
  private SpotifyCursorDto cursors;
}
