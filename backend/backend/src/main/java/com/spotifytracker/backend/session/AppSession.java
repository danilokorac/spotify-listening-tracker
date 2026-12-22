package com.spotifytracker.backend.session;

import com.spotifytracker.backend.common.entity.BaseEntity;
import com.spotifytracker.backend.spotify.account.entity.SpotifyAccount;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

/** A signed-in browser. Only the hash of its token is stored. */
@Getter
@Setter
@Entity
@Table(name = "app_session")
public class AppSession extends BaseEntity {

  @Column(nullable = false, unique = true, length = 64)
  private String tokenHash;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "spotify_account_id", nullable = false)
  private SpotifyAccount spotifyAccount;

  @Column(nullable = false)
  private LocalDateTime expiresAt;
}
