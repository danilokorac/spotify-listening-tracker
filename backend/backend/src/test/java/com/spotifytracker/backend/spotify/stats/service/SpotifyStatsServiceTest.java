package com.spotifytracker.backend.spotify.stats.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.spotifytracker.backend.spotify.artist.repository.SpotifyArtistMetadataRepository;
import com.spotifytracker.backend.spotify.artist.service.SpotifyArtistMetadataService;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import com.spotifytracker.backend.spotify.stats.dto.StatsPeriod;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelinePointDto;
import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

class SpotifyStatsServiceTest {

  private static final UUID ACCOUNT = UUID.randomUUID();
  private static final LocalDateTime NOW = LocalDateTime.of(2026, 1, 14, 12, 0);

  private final PlayedTrackRepository repository = mock(PlayedTrackRepository.class);
  private final Clock clock = Clock.fixed(NOW.toInstant(ZoneOffset.UTC), ZoneOffset.UTC);
  private final SpotifyStatsService service =
      new SpotifyStatsService(
          repository,
          new ListeningHistory(repository, clock),
          new TimelineCalculator(clock),
          new TopListCalculator(mock(SpotifyArtistMetadataRepository.class)),
          mock(SpotifyArtistMetadataService.class),
          clock);

  @Test
  void timelineIncludesDaysWithoutPlays() {
    givenPlays(play(NOW.minusDays(3), 180), play(NOW, 60));

    var timeline = service.getTimeline(ACCOUNT, StatsPeriod.ALL_TIME, TimelineGroupBy.DAY);

    assertThat(timeline.points())
        .extracting(TimelinePointDto::label, TimelinePointDto::totalMinutes)
        .containsExactly(
            org.assertj.core.groups.Tuple.tuple("2026-01-11", 3L),
            org.assertj.core.groups.Tuple.tuple("2026-01-12", 0L),
            org.assertj.core.groups.Tuple.tuple("2026-01-13", 0L),
            org.assertj.core.groups.Tuple.tuple("2026-01-14", 1L));
    assertThat(timeline.summary().bestPeriodLabel()).isEqualTo("2026-01-11");
  }

  @Test
  void weeklyTimelineCrossesTheYearBoundary() {
    givenPlays(play(LocalDateTime.of(2025, 12, 28, 10, 0), 60), play(NOW, 60));

    var timeline = service.getTimeline(ACCOUNT, StatsPeriod.ALL_TIME, TimelineGroupBy.WEEK);

    assertThat(timeline.points())
        .extracting(TimelinePointDto::label)
        .containsExactly("2025-W52", "2026-W01", "2026-W02", "2026-W03");
  }

  @Test
  void changeIgnoresPlaysLaterInTheDayThanNow() {
    givenPlays(
        play(NOW.minusDays(20), 60),
        play(NOW.minusDays(8), 100),
        play(NOW.minusDays(7).plusHours(2), 900),
        play(NOW.minusDays(1), 150));

    var overview = service.getOverview(ACCOUNT, StatsPeriod.LAST_7_DAYS);

    assertThat(overview.changePercent()).isEqualTo(50.0);
  }

  @Test
  void changeIsUnknownWhenThePreviousPeriodWasNotFullyTracked() {
    givenPlays(play(NOW.minusDays(8), 100), play(NOW, 100));

    assertThat(service.getOverview(ACCOUNT, StatsPeriod.LAST_7_DAYS).changePercent()).isNull();
  }

  @Test
  void averagesOnlyCountDaysWithPlays() {
    givenPlays(play(NOW.minusDays(100), 600), play(NOW, 1200));

    var overview = service.getOverview(ACCOUNT, StatsPeriod.ALL_TIME);
    var timeline = service.getTimeline(ACCOUNT, StatsPeriod.ALL_TIME, TimelineGroupBy.WEEK);

    assertThat(overview.activeDays()).isEqualTo(2);
    assertThat(overview.averageMinutesPerActiveDay()).isEqualTo(15);
    assertThat(timeline.summary().averageMinutes()).isEqualTo(15);
  }

  @Test
  void hourlyTotalMatchesOverviewTotal() {
    givenPlays(play(NOW, 90), play(NOW.minusMinutes(5), 90), play(NOW.minusDays(1), 90));

    var hourly = service.getListeningByHour(ACCOUNT, StatsPeriod.ALL_TIME);
    var overview = service.getOverview(ACCOUNT, StatsPeriod.ALL_TIME);

    assertThat(hourly.summary().totalMinutes()).isEqualTo(overview.totalMinutes()).isEqualTo(4);
  }

  @Test
  void emptyHistoryProducesEmptyStats() {
    givenPlays();

    assertThat(service.getOverview(ACCOUNT, StatsPeriod.LAST_30_DAYS).totalPlays()).isZero();
    assertThat(
            service
                .getTimeline(ACCOUNT, StatsPeriod.LAST_30_DAYS, TimelineGroupBy.DAY)
                .points())
        .isEmpty();
  }

  private void givenPlays(PlayedTrack... plays) {
    List<PlayedTrack> newestFirst =
        Stream.of(plays).sorted(Comparator.comparing(PlayedTrack::getPlayedAt).reversed()).toList();

    when(repository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(ACCOUNT))
        .thenReturn(newestFirst);
    when(repository.findAllBySpotifyAccountUuidAndPlayedAtGreaterThanEqualOrderByPlayedAtDesc(
            eq(ACCOUNT), any()))
        .thenAnswer(
            call ->
                newestFirst.stream()
                    .filter(play -> !play.getPlayedAt().isBefore(call.getArgument(1)))
                    .toList());
    when(repository.findFirstBySpotifyAccountUuidOrderByPlayedAtAsc(ACCOUNT))
        .thenReturn(
            newestFirst.isEmpty() ? Optional.empty() : Optional.of(newestFirst.getLast()));
  }

  private PlayedTrack play(LocalDateTime playedAt, long seconds) {
    PlayedTrack track = new PlayedTrack();
    track.setSpotifyTrackId("track");
    track.setTrackName("Track");
    track.setArtistName("Artist");
    track.setDurationMs(seconds * 1000);
    track.setPlayedAt(playedAt);
    return track;
  }
}
