package com.spotifytracker.backend.spotify.playback.entity;

import com.spotifytracker.backend.common.entity.BaseEntity;
import com.spotifytracker.backend.spotify.account.entity.SpotifyAccount;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(
    name = "played_track",
    indexes = {
      @Index(name = "idx_account_played_at", columnList = "spotify_account_id, played_at"),
      @Index(name = "idx_track_id", columnList = "spotify_track_id"),
      @Index(name = "idx_artist_id", columnList = "spotify_artist_id")
    },
    uniqueConstraints = {
      @UniqueConstraint(
          name = "uk_account_track_played_at",
          columnNames = {"spotify_account_id", "spotify_track_id", "played_at"})
    })
public class PlayedTrack extends BaseEntity {

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "spotify_account_id", nullable = false)
  private SpotifyAccount spotifyAccount;

  @Column(nullable = false, length = 100)
  private String spotifyTrackId;

  @Column(length = 100)
  private String spotifyArtistId;

  @Column(nullable = false)
  private String trackName;

  @Column(nullable = false)
  private String artistName;

  private String albumName;

  /** Null means not looked up yet, blank means Spotify has no image. */
  @Column(length = 500)
  private String albumImageUrl;

  @Column(nullable = false)
  private Long durationMs;

  @Column(nullable = false)
  private LocalDateTime playedAt;
}
