package com.spotifytracker.backend.spotify.stats.service;

import com.spotifytracker.backend.spotify.artist.service.SpotifyArtistMetadataService;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import com.spotifytracker.backend.spotify.stats.dto.ListeningByHourResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.ListeningByHourSummaryDto;
import com.spotifytracker.backend.spotify.stats.dto.ListeningHourPointDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsOverviewDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelinePointDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineSummaryDto;
import com.spotifytracker.backend.spotify.stats.dto.TopArtistDto;
import com.spotifytracker.backend.spotify.stats.dto.TopGenreDto;
import com.spotifytracker.backend.spotify.stats.dto.TopTrackDto;
import java.time.LocalDate;
import java.time.temporal.WeekFields;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SpotifyStatsService {

  private final PlayedTrackRepository playedTrackRepository;
  private final SpotifyArtistMetadataService spotifyArtistMetadataService;

  public StatsOverviewDto getOverview(UUID accountUuid) {
    List<PlayedTrack> tracks =
        playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

    long totalPlays = tracks.size();

    long totalMs = tracks.stream().mapToLong(PlayedTrack::getDurationMs).sum();

    long totalMinutes = totalMs / 1000 / 60;
    double totalHours = totalMs / 1000.0 / 60 / 60;
    double totalDays = totalMs / 1000.0 / 60 / 60 / 24;

    return new StatsOverviewDto(totalMinutes, totalHours, totalDays, totalPlays);
  }

  public List<TopTrackDto> getTopTracks(UUID accountUuid, int limit) {
    List<PlayedTrack> tracks =
        playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

    Map<String, List<PlayedTrack>> groupedByTrack =
        tracks.stream().collect(Collectors.groupingBy(PlayedTrack::getSpotifyTrackId));

    return groupedByTrack.values().stream()
        .map(
            trackGroup -> {
              PlayedTrack first = trackGroup.getFirst();
              long playCount = trackGroup.size();
              long totalMinutes =
                  trackGroup.stream().mapToLong(PlayedTrack::getDurationMs).sum() / 1000 / 60;

              return new TopTrackDto(
                  first.getSpotifyTrackId(),
                  first.getTrackName(),
                  first.getArtistName(),
                  playCount,
                  totalMinutes);
            })
        .sorted(
            Comparator.comparingLong(TopTrackDto::playCount)
                .reversed()
                .thenComparing(Comparator.comparingLong(TopTrackDto::totalMinutes).reversed())
                .thenComparing(TopTrackDto::trackName))
        .limit(limit)
        .toList();
  }

  public List<TopArtistDto> getTopArtists(UUID accountUuid, int limit) {
    List<PlayedTrack> tracks =
        playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

    Map<String, List<PlayedTrack>> groupedByArtist =
        tracks.stream().collect(Collectors.groupingBy(PlayedTrack::getArtistName));

    return groupedByArtist.entrySet().stream()
        .map(
            entry -> {
              String artistName = entry.getKey();
              List<PlayedTrack> artistTracks = entry.getValue();

              long playCount = artistTracks.size();
              long totalMinutes =
                  artistTracks.stream().mapToLong(PlayedTrack::getDurationMs).sum() / 1000 / 60;

              return new TopArtistDto(artistName, playCount, totalMinutes);
            })
        .sorted(
            Comparator.comparingLong(TopArtistDto::playCount)
                .reversed()
                .thenComparing(Comparator.comparingLong(TopArtistDto::totalMinutes).reversed())
                .thenComparing(TopArtistDto::artistName))
        .limit(limit)
        .toList();
  }

  public TimelineResponseDto getTimeline(UUID accountUuid, TimelineGroupBy groupBy) {
    List<PlayedTrack> tracks =
        playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

    Map<String, List<PlayedTrack>> grouped =
        tracks.stream()
            .collect(
                Collectors.groupingBy(
                    track -> buildTimelineLabel(track.getPlayedAt().toLocalDate(), groupBy)));

    List<TimelinePointDto> basePoints =
        grouped.entrySet().stream()
            .map(
                entry -> {
                  String label = entry.getKey();
                  List<PlayedTrack> groupedTracks = entry.getValue();

                  long totalPlays = groupedTracks.size();
                  long totalMinutes =
                      groupedTracks.stream().mapToLong(PlayedTrack::getDurationMs).sum()
                          / 1000
                          / 60;

                  return new TimelinePointDto(label, totalMinutes, totalPlays, false);
                })
            .sorted(Comparator.comparing(TimelinePointDto::label))
            .toList();

    long maxMinutes = basePoints.stream().mapToLong(TimelinePointDto::totalMinutes).max().orElse(0);

    List<TimelinePointDto> points =
        basePoints.stream()
            .map(
                point ->
                    new TimelinePointDto(
                        point.label(),
                        point.totalMinutes(),
                        point.totalPlays(),
                        maxMinutes > 0 && point.totalMinutes() == maxMinutes))
            .toList();

    long totalMinutes = points.stream().mapToLong(TimelinePointDto::totalMinutes).sum();

    long averageMinutes = points.isEmpty() ? 0 : totalMinutes / points.size();

    TimelinePointDto bestPoint =
        points.stream().max(Comparator.comparingLong(TimelinePointDto::totalMinutes)).orElse(null);

    TimelinePointDto currentPoint = points.isEmpty() ? null : points.get(points.size() - 1);
    TimelinePointDto previousPoint = points.size() > 1 ? points.get(points.size() - 2) : null;

    Long previousPeriodMinutes = previousPoint != null ? previousPoint.totalMinutes() : null;

    Double changePercent = null;
    if (currentPoint != null && previousPoint != null && previousPoint.totalMinutes() > 0) {
      changePercent =
          ((currentPoint.totalMinutes() - previousPoint.totalMinutes()) * 100.0)
              / previousPoint.totalMinutes();
    }

    TimelineSummaryDto summary =
        new TimelineSummaryDto(
            totalMinutes,
            averageMinutes,
            bestPoint != null ? bestPoint.label() : null,
            bestPoint != null ? bestPoint.totalMinutes() : 0,
            previousPeriodMinutes,
            changePercent);

    return new TimelineResponseDto(points, summary);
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

  public ListeningByHourResponseDto getListeningByHour(UUID accountUuid) {
    List<PlayedTrack> tracks =
        playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

    Map<Integer, HourAggregate> hourMap = new HashMap<>();

    for (PlayedTrack track : tracks) {
      int hour = track.getPlayedAt().getHour();
      long minutes = track.getDurationMs() / 1000 / 60;

      HourAggregate aggregate = hourMap.computeIfAbsent(hour, key -> new HourAggregate());
      aggregate.incrementPlayCount();
      aggregate.addMinutes(minutes);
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

    long totalMinutes = points.stream().mapToLong(ListeningHourPointDto::totalMinutes).sum();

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

  private String buildTimelineLabel(LocalDate date, TimelineGroupBy groupBy) {
    return switch (groupBy) {
      case DAY -> date.toString();
      case WEEK -> {
        WeekFields weekFields = WeekFields.of(Locale.getDefault());
        int week = date.get(weekFields.weekOfWeekBasedYear());
        int year = date.get(weekFields.weekBasedYear());
        yield year + "-W" + String.format("%02d", week);
      }
      case MONTH -> date.getYear() + "-" + String.format("%02d", date.getMonthValue());
    };
  }

  private static class HourAggregate {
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
}
