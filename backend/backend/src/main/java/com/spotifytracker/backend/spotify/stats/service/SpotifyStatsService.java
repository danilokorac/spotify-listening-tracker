package com.spotifytracker.backend.spotify.stats.service;

import com.spotifytracker.backend.spotify.artist.entity.SpotifyArtistMetadata;
import com.spotifytracker.backend.spotify.artist.repository.SpotifyArtistMetadataRepository;
import com.spotifytracker.backend.spotify.artist.service.SpotifyArtistMetadataService;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import com.spotifytracker.backend.spotify.stats.dto.ListeningByHourResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.ListeningByHourSummaryDto;
import com.spotifytracker.backend.spotify.stats.dto.ListeningHourPointDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsOverviewDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsPeriod;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelinePointDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineSummaryDto;
import com.spotifytracker.backend.spotify.stats.dto.TopArtistDto;
import com.spotifytracker.backend.spotify.stats.dto.TopGenreDto;
import com.spotifytracker.backend.spotify.stats.dto.TopTrackDto;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.time.temporal.WeekFields;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SpotifyStatsService {

  private final PlayedTrackRepository playedTrackRepository;
  private final SpotifyArtistMetadataRepository spotifyArtistMetadataRepository;
  private final SpotifyArtistMetadataService spotifyArtistMetadataService;
  private final Clock clock;

  public StatsOverviewDto getOverview(UUID accountUuid, StatsPeriod period) {
    List<PlayedTrack> tracks = findTracks(accountUuid, period);
    long totalMs = sumMs(tracks);

    long days =
        tracks.isEmpty()
            ? 1
            : ChronoUnit.DAYS.between(findStartDate(accountUuid, period), LocalDate.now(clock)) + 1;

    return new StatsOverviewDto(
        toMinutes(totalMs),
        tracks.size(),
        tracks.stream().map(PlayedTrack::getArtistName).distinct().count(),
        tracks.stream().map(PlayedTrack::getSpotifyTrackId).distinct().count(),
        toMinutes(totalMs / days),
        calculateChangePercent(accountUuid, period, totalMs));
  }

  public List<TopTrackDto> getTopTracks(UUID accountUuid, StatsPeriod period, int limit) {
    Map<String, List<PlayedTrack>> groupedByTrack =
        findTracks(accountUuid, period).stream()
            .collect(Collectors.groupingBy(PlayedTrack::getSpotifyTrackId));

    return groupedByTrack.values().stream()
        .map(
            trackGroup -> {
              PlayedTrack first = trackGroup.getFirst();
              String imageUrl =
                  trackGroup.stream()
                      .map(PlayedTrack::getAlbumImageUrl)
                      .filter(url -> url != null && !url.isBlank())
                      .findFirst()
                      .orElse(null);

              return new TopTrackDto(
                  first.getSpotifyTrackId(),
                  first.getTrackName(),
                  first.getArtistName(),
                  imageUrl,
                  trackGroup.size(),
                  toMinutes(sumMs(trackGroup)));
            })
        .sorted(
            Comparator.comparingLong(TopTrackDto::playCount)
                .reversed()
                .thenComparing(Comparator.comparingLong(TopTrackDto::totalMinutes).reversed())
                .thenComparing(TopTrackDto::trackName))
        .limit(limit)
        .toList();
  }

  public List<TopArtistDto> getTopArtists(UUID accountUuid, StatsPeriod period, int limit) {
    List<PlayedTrack> tracks = findTracks(accountUuid, period);

    Map<String, String> artistIds =
        tracks.stream()
            .filter(track -> track.getSpotifyArtistId() != null)
            .collect(
                Collectors.toMap(
                    PlayedTrack::getArtistName,
                    PlayedTrack::getSpotifyArtistId,
                    (first, second) -> first));

    List<TopArtistDto> topArtists =
        tracks.stream().collect(Collectors.groupingBy(PlayedTrack::getArtistName)).entrySet().stream()
            .map(
                entry ->
                    new TopArtistDto(
                        entry.getKey(),
                        null,
                        entry.getValue().size(),
                        toMinutes(sumMs(entry.getValue()))))
            .sorted(
                Comparator.comparingLong(TopArtistDto::playCount)
                    .reversed()
                    .thenComparing(Comparator.comparingLong(TopArtistDto::totalMinutes).reversed())
                    .thenComparing(TopArtistDto::artistName))
            .limit(limit)
            .toList();

    List<String> topArtistIds =
        topArtists.stream()
            .map(artist -> artistIds.get(artist.artistName()))
            .filter(Objects::nonNull)
            .toList();

    Map<String, String> imagesById =
        spotifyArtistMetadataRepository.findAllBySpotifyArtistIdIn(topArtistIds).stream()
            .filter(metadata -> metadata.getImageUrl() != null && !metadata.getImageUrl().isBlank())
            .collect(
                Collectors.toMap(
                    SpotifyArtistMetadata::getSpotifyArtistId, SpotifyArtistMetadata::getImageUrl));

    return topArtists.stream()
        .map(
            artist -> {
              String artistId = artistIds.get(artist.artistName());
              return new TopArtistDto(
                  artist.artistName(),
                  artistId != null ? imagesById.get(artistId) : null,
                  artist.playCount(),
                  artist.totalMinutes());
            })
        .toList();
  }

  public TimelineResponseDto getTimeline(
      UUID accountUuid, StatsPeriod period, TimelineGroupBy groupBy) {
    List<PlayedTrack> tracks = findTracks(accountUuid, period);

    if (tracks.isEmpty()) {
      return new TimelineResponseDto(List.of(), new TimelineSummaryDto(0, 0, null, 0));
    }

    Map<LocalDate, List<PlayedTrack>> grouped =
        tracks.stream()
            .collect(
                Collectors.groupingBy(
                    track -> startOfGroup(track.getPlayedAt().toLocalDate(), groupBy)));

    long maxMinutes =
        grouped.values().stream().mapToLong(group -> toMinutes(sumMs(group))).max().orElse(0);

    // Walk the calendar rather than the data, so that silent days show up as zero.
    List<TimelinePointDto> points = new ArrayList<>();
    LocalDate last = LocalDate.now(clock);
    for (LocalDate date = startOfGroup(findStartDate(accountUuid, period), groupBy);
        !date.isAfter(last);
        date = nextGroup(date, groupBy)) {
      List<PlayedTrack> group = grouped.getOrDefault(date, List.of());
      long minutes = toMinutes(sumMs(group));
      points.add(
          new TimelinePointDto(
              buildTimelineLabel(date, groupBy),
              minutes,
              group.size(),
              maxMinutes > 0 && minutes == maxMinutes));
    }

    long totalMs = sumMs(tracks);
    TimelinePointDto best =
        points.stream().filter(TimelinePointDto::peak).findFirst().orElse(null);

    return new TimelineResponseDto(
        points,
        new TimelineSummaryDto(
            toMinutes(totalMs),
            toMinutes(totalMs / Math.max(1, points.size())),
            best != null ? best.label() : null,
            best != null ? best.totalMinutes() : 0));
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
    List<PlayedTrack> tracks = findTracks(accountUuid, period);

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

  private List<PlayedTrack> findTracks(UUID accountUuid, StatsPeriod period) {
    if (period.days() == null) {
      return playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);
    }

    return playedTrackRepository
        .findAllBySpotifyAccountUuidAndPlayedAtGreaterThanEqualOrderByPlayedAtDesc(
            accountUuid, startOfWindow(period).atStartOfDay());
  }

  private LocalDate startOfWindow(StatsPeriod period) {
    return LocalDate.now(clock).minusDays(period.days() - 1L);
  }

  /** First day of the period, but never earlier than the first tracked play. */
  private LocalDate findStartDate(UUID accountUuid, StatsPeriod period) {
    LocalDate firstTracked =
        findFirstPlayedAt(accountUuid).map(LocalDateTime::toLocalDate).orElse(LocalDate.now(clock));

    if (period.days() == null || firstTracked.isAfter(startOfWindow(period))) {
      return firstTracked;
    }
    return startOfWindow(period);
  }

  private Optional<LocalDateTime> findFirstPlayedAt(UUID accountUuid) {
    return playedTrackRepository
        .findFirstBySpotifyAccountUuidOrderByPlayedAtAsc(accountUuid)
        .map(PlayedTrack::getPlayedAt);
  }

  /** Both windows end at the same time of day, so an unfinished today does not look like a drop. */
  private Double calculateChangePercent(UUID accountUuid, StatsPeriod period, long currentMs) {
    if (period.days() == null) {
      return null;
    }

    LocalDateTime previousFrom =
        startOfWindow(period).minusDays(period.days()).atStartOfDay();
    LocalDateTime previousTo = LocalDateTime.now(clock).minusDays(period.days());

    boolean fullyTracked =
        findFirstPlayedAt(accountUuid)
            .map(first -> !first.toLocalDate().isAfter(previousFrom.toLocalDate()))
            .orElse(false);
    if (!fullyTracked) {
      return null;
    }

    long previousMs =
        playedTrackRepository
            .findAllBySpotifyAccountUuidAndPlayedAtGreaterThanEqualOrderByPlayedAtDesc(
                accountUuid, previousFrom)
            .stream()
            .filter(track -> track.getPlayedAt().isBefore(previousTo))
            .mapToLong(PlayedTrack::getDurationMs)
            .sum();

    return previousMs > 0 ? (currentMs - previousMs) * 100.0 / previousMs : null;
  }

  private static long sumMs(List<PlayedTrack> tracks) {
    return tracks.stream().mapToLong(PlayedTrack::getDurationMs).sum();
  }

  private static long toMinutes(long ms) {
    return ms / 1000 / 60;
  }

  private LocalDate startOfGroup(LocalDate date, TimelineGroupBy groupBy) {
    return switch (groupBy) {
      case DAY -> date;
      case WEEK -> date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
      case MONTH -> date.withDayOfMonth(1);
    };
  }

  private LocalDate nextGroup(LocalDate date, TimelineGroupBy groupBy) {
    return switch (groupBy) {
      case DAY -> date.plusDays(1);
      case WEEK -> date.plusWeeks(1);
      case MONTH -> date.plusMonths(1);
    };
  }

  private String buildTimelineLabel(LocalDate date, TimelineGroupBy groupBy) {
    return switch (groupBy) {
      case DAY -> date.toString();
      case WEEK -> {
        int week = date.get(WeekFields.ISO.weekOfWeekBasedYear());
        int year = date.get(WeekFields.ISO.weekBasedYear());
        yield year + "-W" + String.format("%02d", week);
      }
      case MONTH -> date.getYear() + "-" + String.format("%02d", date.getMonthValue());
    };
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
