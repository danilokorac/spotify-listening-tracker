package com.spotifytracker.backend.spotify.stats.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.spotifytracker.backend.common.error.ResourceNotFoundException;
import com.spotifytracker.backend.spotify.artist.repository.SpotifyArtistMetadataRepository;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class WrappedServiceTest {

  private static final UUID ACCOUNT = UUID.randomUUID();
  private static final LocalDateTime NOW = LocalDateTime.of(2026, 1, 14, 12, 0);

  private final PlayedTrackRepository repository = mock(PlayedTrackRepository.class);
  private final Clock clock = Clock.fixed(NOW.toInstant(ZoneOffset.UTC), ZoneOffset.UTC);
  private final WrappedService service =
      new WrappedService(
          new ListeningHistory(repository, clock),
          new TopListCalculator(mock(SpotifyArtistMetadataRepository.class)));

  @BeforeEach
  void setUp() {
    when(repository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(ACCOUNT))
        .thenReturn(
            List.of(
                play("t1", "Ana", LocalDateTime.of(2026, 1, 3, 21, 5)),
                play("t2", "Boris", LocalDateTime.of(2026, 1, 3, 21, 0)),
                play("t1", "Ana", LocalDateTime.of(2026, 1, 2, 9, 0)),
                play("t1", "Ana", LocalDateTime.of(2025, 12, 31, 9, 0))));
  }

  @Test
  void summarisesOneMonth() {
    var wrapped = service.getWrapped(ACCOUNT, 2026, 1);

    assertThat(wrapped.totalPlays()).isEqualTo(3);
    assertThat(wrapped.newArtists()).isEqualTo(1);
    assertThat(wrapped.longestStreak()).isEqualTo(2);
    assertThat(wrapped.bestDay().date()).isEqualTo(LocalDate.of(2026, 1, 3));
    assertThat(wrapped.peakHour()).isEqualTo(21);
    assertThat(wrapped.topArtists().getFirst().artistName()).isEqualTo("Ana");
  }

  @Test
  void newArtistsAreUnknownInTheFirstTrackedPeriod() {
    assertThat(service.getWrapped(ACCOUNT, 2025, null).newArtists()).isNull();
  }

  @Test
  void listsMonthsWithPlaysNewestFirst() {
    assertThat(service.getMonths(ACCOUNT))
        .containsExactly(YearMonth.of(2026, 1), YearMonth.of(2025, 12));
  }

  @Test
  void emptyPeriodIsNotFound() {
    assertThatThrownBy(() -> service.getWrapped(ACCOUNT, 2026, 2))
        .isInstanceOf(ResourceNotFoundException.class);
  }

  private PlayedTrack play(String trackId, String artist, LocalDateTime at) {
    PlayedTrack track = new PlayedTrack();
    track.setSpotifyTrackId(trackId);
    track.setTrackName(trackId);
    track.setArtistName(artist);
    track.setDurationMs(60_000L);
    track.setPlayedAt(at);
    return track;
  }
}
