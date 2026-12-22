package com.spotifytracker.backend.spotify.auth.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class SpotifyProfileResponse {

  private String id;

  @JsonProperty("display_name")
  private String displayName;

  private String email;
}
