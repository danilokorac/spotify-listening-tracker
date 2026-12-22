package com.spotifytracker.backend.spotify.stats.service;

import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import com.spotifytracker.backend.spotify.stats.dto.StatsPeriod;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** Read access to an account's plays, newest first. */
@Component
@RequiredArgsConstructor
public class ListeningHistory {

  private final PlayedTrackRepository playedTrackRepository;
  private final Clock clock;

  public List<PlayedTrack> findAll(UUID accountUuid) {
    return playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);
  }

  public List<PlayedTrack> findTracks(UUID accountUuid, StatsPeriod period) {
    return period.days() == null
        ? findAll(accountUuid)
        : findSince(accountUuid, startOfWindow(period).atStartOfDay());
  }

  public List<PlayedTrack> findSince(UUID accountUuid, LocalDateTime from) {
    return playedTrackRepository
        .findAllBySpotifyAccountUuidAndPlayedAtGreaterThanEqualOrderByPlayedAtDesc(
            accountUuid, from);
  }

  public Optional<LocalDateTime> findFirstPlayedAt(UUID accountUuid) {
    return playedTrackRepository
        .findFirstBySpotifyAccountUuidOrderByPlayedAtAsc(accountUuid)
        .map(PlayedTrack::getPlayedAt);
  }

  public LocalDate startOfWindow(StatsPeriod period) {
    return today().minusDays(period.days() - 1L);
  }

  /** First day of the period, but never earlier than the first play. */
  public LocalDate startDate(StatsPeriod period, LocalDateTime firstPlayedAt) {
    LocalDate firstDay = firstPlayedAt.toLocalDate();
    return period.days() == null || firstDay.isAfter(startOfWindow(period))
        ? firstDay
        : startOfWindow(period);
  }

  public LocalDate today() {
    return LocalDate.now(clock);
  }

  public static long sumMs(Collection<PlayedTrack> tracks) {
    return tracks.stream().mapToLong(PlayedTrack::getDurationMs).sum();
  }

  public static long toMinutes(long ms) {
    return ms / 1000 / 60;
  }
}
