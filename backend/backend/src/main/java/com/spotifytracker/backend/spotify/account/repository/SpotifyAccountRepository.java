package com.spotifytracker.backend.spotify.account.repository;

import com.spotifytracker.backend.spotify.account.entity.SpotifyAccount;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpotifyAccountRepository extends JpaRepository<SpotifyAccount, UUID> {

  Optional<SpotifyAccount> findBySpotifyUserId(String spotifyUserId);

  List<SpotifyAccount> findAllByActiveTrue();
}
