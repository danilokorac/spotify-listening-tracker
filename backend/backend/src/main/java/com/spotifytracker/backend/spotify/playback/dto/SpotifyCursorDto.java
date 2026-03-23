package com.spotifytracker.backend.spotify.playback.dto;

import lombok.Data;

@Data
public class SpotifyCursorDto {

  private String after;

  private String before;
}
