package com.spotifytracker.backend.spotify.artist.dto;

import com.spotifytracker.backend.spotify.client.SpotifyImageDto;
import java.util.List;
import lombok.Data;

@Data
public class SpotifyArtistDetailsDto {

  private String id;

  private String name;

  private List<String> genres;

  private List<SpotifyImageDto> images;
}
