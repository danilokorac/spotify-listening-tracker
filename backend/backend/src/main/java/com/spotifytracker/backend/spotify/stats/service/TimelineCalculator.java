package com.spotifytracker.backend.spotify.stats.service;

import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.sumMs;
import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.toMinutes;

import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelinePointDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineSummaryDto;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.time.temporal.WeekFields;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class TimelineCalculator {

  private final Clock clock;

  /** The average only counts days, weeks or months with at least one play. */
  public TimelineResponseDto calculate(
      List<PlayedTrack> tracks, LocalDate start, TimelineGroupBy groupBy) {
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
    for (LocalDate date = startOfGroup(start, groupBy);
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
            toMinutes(totalMs / grouped.size()),
            best != null ? best.label() : null,
            best != null ? best.totalMinutes() : 0));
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
}
