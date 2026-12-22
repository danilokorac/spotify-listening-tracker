package com.spotifytracker.backend.spotify.playback.dto;

import com.spotifytracker.backend.spotify.client.SpotifyImageDto;
import java.util.List;
import lombok.Data;

@Data
public class SpotifyAlbumDto {

  private String name;

  private List<SpotifyImageDto> images;
}
