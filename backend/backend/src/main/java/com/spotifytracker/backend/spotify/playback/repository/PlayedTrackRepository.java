package com.spotifytracker.backend.spotify.playback.repository;

import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

public interface PlayedTrackRepository extends JpaRepository<PlayedTrack, UUID> {

  boolean existsBySpotifyAccountUuidAndSpotifyTrackIdAndPlayedAt(
      UUID spotifyAccountUuid, String spotifyTrackId, LocalDateTime playedAt);

  List<PlayedTrack> findAllBySpotifyAccountUuidOrderByPlayedAtDesc(UUID spotifyAccountUuid);

  List<PlayedTrack> findAllBySpotifyAccountUuidOrderByPlayedAtDesc(
      UUID spotifyAccountUuid, Limit limit);

  List<PlayedTrack> findAllBySpotifyAccountUuidAndPlayedAtGreaterThanEqualOrderByPlayedAtDesc(
      UUID spotifyAccountUuid, LocalDateTime from);

  @Query(
      """
      select t.spotifyTrackId from PlayedTrack t
      where t.spotifyAccount.uuid = :accountUuid and t.albumImageUrl is null
      group by t.spotifyTrackId
      order by count(t) desc
      """)
  List<String> findTrackIdsWithoutArtwork(UUID accountUuid, Limit limit);

  @Query(
      """
      select t.spotifyArtistId as artistId, min(t.artistName) as artistName from PlayedTrack t
      where t.spotifyAccount.uuid = :accountUuid
        and t.spotifyArtistId is not null
        and not exists (
          select m from SpotifyArtistMetadata m
          where m.spotifyArtistId = t.spotifyArtistId and m.imageUrl is not null)
      group by t.spotifyArtistId
      order by count(t) desc
      """)
  List<ArtistReference> findArtistsWithoutArtwork(UUID accountUuid, Limit limit);

  @Transactional
  @Modifying
  @Query(
      """
      update PlayedTrack t set t.albumImageUrl = :imageUrl
      where t.spotifyTrackId = :trackId and t.albumImageUrl is null
      """)
  void setMissingArtwork(String trackId, String imageUrl);

  interface ArtistReference {
    String getArtistId();

    String getArtistName();
  }

  Optional<PlayedTrack> findFirstBySpotifyAccountUuidOrderByPlayedAtAsc(UUID spotifyAccountUuid);
}
