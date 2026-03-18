package com.spotifytracker.backend.spotify.account.entity;

import com.spotifytracker.backend.common.entity.BaseEntity;
import jakarta.persistence.*;
import java.time.OffsetDateTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "spotify_token")
public class SpotifyToken extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "spotify_account_id", nullable = false, unique = true)
    private SpotifyAccount spotifyAccount;

    @Column(nullable = false, length = 3000)
    private String accessToken;

    @Column(nullable = false, length = 3000)
    private String refreshToken;

    @Column(nullable = false)
    private OffsetDateTime accessTokenExpiresAt;
}