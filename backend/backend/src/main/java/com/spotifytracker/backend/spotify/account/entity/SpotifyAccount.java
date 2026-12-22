package com.spotifytracker.backend.spotify.account.entity;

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
@Table(name = "spotify_account")
public class SpotifyAccount extends BaseEntity {

  @Column(nullable = false, unique = true, length = 100)
  private String spotifyUserId;

  @Column(nullable = false, length = 255)
  private String displayName;

  @Column(length = 255)
  private String email;

  @Column(nullable = false)
  private boolean active = true;

  @Column private LocalDateTime lastSyncedAt;
}
