package com.spotifytracker.backend.spotify.account.repository;

import com.spotifytracker.backend.spotify.account.entity.SpotifyToken;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface SpotifyTokenRepository extends JpaRepository<SpotifyToken, UUID> {

    Optional<SpotifyToken> findBySpotifyAccountUuid(UUID spotifyAccountUuid);
}