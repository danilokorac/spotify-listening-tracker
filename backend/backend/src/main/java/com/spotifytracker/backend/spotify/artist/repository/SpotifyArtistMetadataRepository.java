package com.spotifytracker.backend.spotify.artist.repository;

import com.spotifytracker.backend.spotify.artist.entity.SpotifyArtistMetadata;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpotifyArtistMetadataRepository
    extends JpaRepository<SpotifyArtistMetadata, UUID> {

  Optional<SpotifyArtistMetadata> findBySpotifyArtistId(String spotifyArtistId);

  List<SpotifyArtistMetadata> findAllBySpotifyArtistIdIn(Collection<String> spotifyArtistIds);
}
