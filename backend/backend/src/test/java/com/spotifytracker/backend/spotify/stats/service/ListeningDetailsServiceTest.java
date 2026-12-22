package com.spotifytracker.backend.spotify.stats.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.spotifytracker.backend.common.error.ResourceNotFoundException;
import com.spotifytracker.backend.spotify.artist.repository.SpotifyArtistMetadataRepository;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import com.spotifytracker.backend.spotify.stats.dto.StatsPeriod;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ListeningDetailsServiceTest {

  private static final UUID ACCOUNT = UUID.randomUUID();
  private static final LocalDateTime NOW = LocalDateTime.of(2026, 1, 14, 12, 0);

  private final PlayedTrackRepository repository = mock(PlayedTrackRepository.class);
  private final Clock clock = Clock.fixed(NOW.toInstant(ZoneOffset.UTC), ZoneOffset.UTC);
  private final ListeningDetailsService service =
      new ListeningDetailsService(
          new ListeningHistory(repository, clock),
          new TimelineCalculator(clock),
          new TopListCalculator(mock(SpotifyArtistMetadataRepository.class)));

  @BeforeEach
  void setUp() {
    when(repository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(ACCOUNT))
        .thenReturn(
            List.of(
                play("t1", "a1", "Ana", NOW),
                play("t3", "b1", "Boris", NOW.minusDays(1)),
                play("t3", "b1", "Boris", NOW.minusDays(2)),
                play("t3", "b1", "Boris", NOW.minusDays(3)),
                play("t2", null, "Ana", NOW.minusDays(4))));
  }

  @Test
  void artistIncludesOlderPlaysSavedWithoutAnArtistId() {
    var artist = service.getArtist(ACCOUNT, "a1", StatsPeriod.ALL_TIME, TimelineGroupBy.DAY);

    assertThat(artist.totals().totalPlays()).isEqualTo(2);
    assertThat(artist.totals().rank()).isEqualTo(2);
    assertThat(artist.totals().firstPlayedAt()).isEqualTo(NOW.minusDays(4));
    assertThat(artist.uniqueTracks()).isEqualTo(2);
    assertThat(artist.timeline().points()).hasSize(5);
  }

  @Test
  void trackFindsTheArtistIdFromOtherPlaysOfTheSameArtist() {
    var track = service.getTrack(ACCOUNT, "t2", StatsPeriod.ALL_TIME, TimelineGroupBy.DAY);

    assertThat(track.spotifyArtistId()).isEqualTo("a1");
  }

  @Test
  void unknownArtistIsNotFound() {
    assertThatThrownBy(
            () -> service.getArtist(ACCOUNT, "x", StatsPeriod.ALL_TIME, TimelineGroupBy.DAY))
        .isInstanceOf(ResourceNotFoundException.class);
  }

  private PlayedTrack play(String trackId, String artistId, String artist, LocalDateTime at) {
    PlayedTrack track = new PlayedTrack();
    track.setSpotifyTrackId(trackId);
    track.setSpotifyArtistId(artistId);
    track.setTrackName(trackId);
    track.setArtistName(artist);
    track.setDurationMs(60_000L);
    track.setPlayedAt(at);
    return track;
  }
}
