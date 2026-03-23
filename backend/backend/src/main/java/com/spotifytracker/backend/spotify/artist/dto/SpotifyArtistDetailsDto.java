package com.spotifytracker.backend.spotify.artist.dto;

import java.util.List;
import lombok.Data;

@Data
public class SpotifyArtistDetailsDto {

  private String id;

  private String name;

  private List<String> genres;
}
