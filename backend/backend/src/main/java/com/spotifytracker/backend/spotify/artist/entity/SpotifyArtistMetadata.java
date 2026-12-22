package com.spotifytracker.backend.spotify.artist.entity;

import com.spotifytracker.backend.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "spotify_artist_metadata")
public class SpotifyArtistMetadata extends BaseEntity {

  @Column(nullable = false, unique = true, length = 100)
  private String spotifyArtistId;

  @Column(nullable = false)
  private String artistName;

  @Column(columnDefinition = "TEXT")
  private String genres;

  /** Null means not looked up yet, blank means Spotify has no image. */
  @Column(length = 500)
  private String imageUrl;

  @Column private LocalDateTime lastFetchedAt;
}
