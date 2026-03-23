package com.spotifytracker.backend.spotify.playback.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import lombok.Data;

@Data
public class SpotifyTrackDto {

  private String id;

  private String name;

  @JsonProperty("duration_ms")
  private Long durationMs;

  private SpotifyAlbumDto album;

  private List<SpotifyArtistDto> artists;
}
