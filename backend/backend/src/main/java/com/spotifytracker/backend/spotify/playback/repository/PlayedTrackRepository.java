package com.spotifytracker.backend.spotify.playback.repository;

import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlayedTrackRepository extends JpaRepository<PlayedTrack, UUID> {

    boolean existsBySpotifyAccountUuidAndSpotifyTrackIdAndPlayedAt(
    UUID spotifyAccountUuid,
    String spotifyTrackId,
    OffsetDateTime playedAt
);

    List<PlayedTrack> findAllBySpotifyAccountUuidOrderByPlayedAtDesc(UUID spotifyAccountUuid);
}