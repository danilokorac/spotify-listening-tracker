package com.spotifytracker.backend.spotify.stats.service;

import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.sumMs;
import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.toMinutes;

import com.spotifytracker.backend.spotify.artist.service.SpotifyArtistMetadataService;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import com.spotifytracker.backend.spotify.stats.dto.ListeningByHourResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.ListeningByHourSummaryDto;
import com.spotifytracker.backend.spotify.stats.dto.ListeningHourPointDto;
import com.spotifytracker.backend.spotify.stats.dto.RecentPlayDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsOverviewDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsPeriod;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelineResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.TopArtistDto;
import com.spotifytracker.backend.spotify.stats.dto.TopGenreDto;
import com.spotifytracker.backend.spotify.stats.dto.TopTrackDto;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SpotifyStatsService {

  private final PlayedTrackRepository playedTrackRepository;
  private final ListeningHistory history;
  private final TimelineCalculator timelineCalculator;
  private final TopListCalculator topListCalculator;
  private final SpotifyArtistMetadataService spotifyArtistMetadataService;
  private final Clock clock;

  public StatsOverviewDto getOverview(UUID accountUuid, StatsPeriod period) {
    List<PlayedTrack> tracks = history.findTracks(accountUuid, period);
    long totalMs = sumMs(tracks);

    long activeDays =
        tracks.stream().map(track -> track.getPlayedAt().toLocalDate()).distinct().count();

    return new StatsOverviewDto(
        toMinutes(totalMs),
        tracks.size(),
        tracks.stream().map(PlayedTrack::getArtistName).distinct().count(),
        tracks.stream().map(PlayedTrack::getSpotifyTrackId).distinct().count(),
        activeDays,
        toMinutes(totalMs / Math.max(1, activeDays)),
        calculateChangePercent(accountUuid, period, totalMs));
  }

  public List<TopTrackDto> getTopTracks(UUID accountUuid, StatsPeriod period, int limit) {
    return topListCalculator.topTracks(history.findTracks(accountUuid, period), limit);
  }

  public List<TopArtistDto> getTopArtists(UUID accountUuid, StatsPeriod period, int limit) {
    return topListCalculator.topArtists(history.findTracks(accountUuid, period), limit);
  }

  public List<RecentPlayDto> getRecentPlays(UUID accountUuid, int limit) {
    return playedTrackRepository
        .findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid, Limit.of(limit))
        .stream()
        .map(
            play ->
                new RecentPlayDto(
                    play.getSpotifyTrackId(),
                    play.getTrackName(),
                    play.getArtistName(),
                    play.getAlbumImageUrl(),
                    play.getPlayedAt()))
        .toList();
  }

  public TimelineResponseDto getTimeline(
      UUID accountUuid, StatsPeriod period, TimelineGroupBy groupBy) {
    LocalDate start =
        history
            .findFirstPlayedAt(accountUuid)
            .map(first -> history.startDate(period, first))
            .orElseGet(history::today);
    return timelineCalculator.calculate(history.findTracks(accountUuid, period), start, groupBy);
  }

  public List<TopGenreDto> getTopGenres(UUID accountUuid, int limit) {
    List<PlayedTrack> tracks =
        playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

    Map<String, GenreAggregate> genreMap = new HashMap<>();

    for (PlayedTrack track : tracks) {
      List<String> genres =
          spotifyArtistMetadataService.getGenresForArtist(
              accountUuid, track.getSpotifyArtistId(), track.getArtistName());

      if (genres.isEmpty()) {
        continue;
      }

      long minutes = track.getDurationMs() / 1000 / 60;

      for (String genre : genres) {
        GenreAggregate aggregate = genreMap.computeIfAbsent(genre, key -> new GenreAggregate());
        aggregate.incrementPlayCount();
        aggregate.addMinutes(minutes);
      }
    }

    return genreMap.entrySet().stream()
        .map(
            entry ->
                new TopGenreDto(
                    entry.getKey(),
                    entry.getValue().getPlayCount(),
                    entry.getValue().getTotalMinutes()))
        .sorted(
            Comparator.comparingLong(TopGenreDto::playCount)
                .reversed()
                .thenComparing(Comparator.comparingLong(TopGenreDto::totalMinutes).reversed())
                .thenComparing(TopGenreDto::genre))
        .limit(limit)
        .toList();
  }

  public ListeningByHourResponseDto getListeningByHour(UUID accountUuid, StatsPeriod period) {
    List<PlayedTrack> tracks = history.findTracks(accountUuid, period);

    Map<Integer, HourAggregate> hourMap = new HashMap<>();

    for (PlayedTrack track : tracks) {
      int hour = track.getPlayedAt().getHour();

      HourAggregate aggregate = hourMap.computeIfAbsent(hour, key -> new HourAggregate());
      aggregate.incrementPlayCount();
      aggregate.addMs(track.getDurationMs());
    }

    long peakMinutes =
        hourMap.values().stream().mapToLong(HourAggregate::getTotalMinutes).max().orElse(0);

    List<ListeningHourPointDto> points = new ArrayList<>();

    for (int hour = 0; hour < 24; hour++) {
      HourAggregate aggregate = hourMap.get(hour);

      long totalMinutes = aggregate != null ? aggregate.getTotalMinutes() : 0;
      long totalPlays = aggregate != null ? aggregate.getPlayCount() : 0;

      points.add(
          new ListeningHourPointDto(
              hour,
              formatHourLabel(hour),
              totalMinutes,
              totalPlays,
              peakMinutes > 0 && totalMinutes == peakMinutes));
    }

    long totalMinutes = toMinutes(sumMs(tracks));

    long activeHours = points.stream().filter(point -> point.totalMinutes() > 0).count();

    long averageMinutesPerActiveHour = activeHours > 0 ? totalMinutes / activeHours : 0;

    ListeningHourPointDto peakPoint =
        points.stream()
            .max(Comparator.comparingLong(ListeningHourPointDto::totalMinutes))
            .orElse(null);

    ListeningByHourSummaryDto summary =
        new ListeningByHourSummaryDto(
            totalMinutes,
            averageMinutesPerActiveHour,
            peakPoint != null ? peakPoint.hour() : -1,
            peakPoint != null ? peakPoint.label() : null,
            peakPoint != null ? peakPoint.totalMinutes() : 0);

    return new ListeningByHourResponseDto(points, summary);
  }

  private static class GenreAggregate {
    private long playCount;
    private long totalMinutes;

    public void incrementPlayCount() {
      this.playCount++;
    }

    public void addMinutes(long minutes) {
      this.totalMinutes += minutes;
    }

    public long getPlayCount() {
      return playCount;
    }

    public long getTotalMinutes() {
      return totalMinutes;
    }
  }

  private String formatHourLabel(int hour) {
    return String.format("%02d:00", hour);
  }

  /** Both windows end at the same time of day, so an unfinished today does not look like a drop. */
  private Double calculateChangePercent(UUID accountUuid, StatsPeriod period, long currentMs) {
    if (period.days() == null) {
      return null;
    }

    LocalDateTime previousFrom =
        history.startOfWindow(period).minusDays(period.days()).atStartOfDay();
    LocalDateTime previousTo = LocalDateTime.now(clock).minusDays(period.days());

    boolean fullyTracked =
        history
            .findFirstPlayedAt(accountUuid)
            .map(first -> !first.toLocalDate().isAfter(previousFrom.toLocalDate()))
            .orElse(false);
    if (!fullyTracked) {
      return null;
    }

    long previousMs =
        history.findSince(accountUuid, previousFrom).stream()
            .filter(track -> track.getPlayedAt().isBefore(previousTo))
            .mapToLong(PlayedTrack::getDurationMs)
            .sum();

    return previousMs > 0 ? (currentMs - previousMs) * 100.0 / previousMs : null;
  }

  private static class HourAggregate {
    private long playCount;
    private long totalMs;

    public void incrementPlayCount() {
      this.playCount++;
    }

    public void addMs(long ms) {
      this.totalMs += ms;
    }

    public long getPlayCount() {
      return playCount;
    }

    public long getTotalMinutes() {
      return toMinutes(totalMs);
    }
  }
}
