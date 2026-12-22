package com.spotifytracker.backend.spotify.client;

import java.util.Comparator;
import java.util.List;
import lombok.Data;

@Data
public class SpotifyImageDto {

  private static final int PREFERRED_WIDTH = 300;

  private String url;

  private Integer width;

  /** Picks the image closest to 300px wide, or null when there is none. */
  public static String pickUrl(List<SpotifyImageDto> images) {
    if (images == null) {
      return null;
    }

    return images.stream()
        .filter(image -> image.getUrl() != null && !image.getUrl().isBlank())
        .min(
            Comparator.comparingInt(
                image ->
                    image.getWidth() == null
                        ? Integer.MAX_VALUE
                        : Math.abs(image.getWidth() - PREFERRED_WIDTH)))
        .map(SpotifyImageDto::getUrl)
        .orElse(null);
  }
}
