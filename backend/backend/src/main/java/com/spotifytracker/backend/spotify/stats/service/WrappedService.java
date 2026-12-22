package com.spotifytracker.backend.spotify.stats.service;

import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.sumMs;
import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.toMinutes;

import com.spotifytracker.backend.common.error.ResourceNotFoundException;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.stats.dto.CalendarDayDto;
import com.spotifytracker.backend.spotify.stats.dto.WrappedDto;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WrappedService {

  private static final int TOP = 5;

  private final ListeningHistory history;
  private final TopListCalculator topListCalculator;

  /** Months with at least one play, newest first. */
  public List<YearMonth> getMonths(UUID accountUuid) {
    return history.findAll(accountUuid).stream()
        .map(play -> YearMonth.from(play.getPlayedAt()))
        .distinct()
        .toList();
  }

  /** Summary of a month, or of the whole year when month is null. */
  public WrappedDto getWrapped(UUID accountUuid, int year, Integer month) {
    List<PlayedTrack> all = history.findAll(accountUuid);
    List<PlayedTrack> plays =
        all.stream()
            .filter(play -> play.getPlayedAt().getYear() == year)
            .filter(play -> month == null || play.getPlayedAt().getMonthValue() == month)
            .toList();

    if (plays.isEmpty()) {
      throw new ResourceNotFoundException("No plays in this period");
    }

    Map<LocalDate, List<PlayedTrack>> byDay =
        groupBy(plays, play -> play.getPlayedAt().toLocalDate());
    Map<Integer, List<PlayedTrack>> byHour = groupBy(plays, play -> play.getPlayedAt().getHour());
    Map.Entry<LocalDate, List<PlayedTrack>> bestDay = largest(byDay);
    Set<String> artists =
        plays.stream().map(PlayedTrack::getArtistName).collect(Collectors.toSet());

    return new WrappedDto(
        year,
        month,
        toMinutes(sumMs(plays)),
        plays.size(),
        plays.stream().map(PlayedTrack::getSpotifyTrackId).distinct().count(),
        artists.size(),
        countNewArtists(all, plays, artists),
        byDay.size(),
        Streaks.longest(byDay.keySet()),
        new CalendarDayDto(
            bestDay.getKey(), toMinutes(sumMs(bestDay.getValue())), bestDay.getValue().size()),
        largest(byHour).getKey(),
        topListCalculator.topTracks(plays, TOP),
        topListCalculator.topArtists(plays, TOP));
  }

  private Long countNewArtists(
      List<PlayedTrack> all, List<PlayedTrack> plays, Set<String> artists) {
    PlayedTrack firstInPeriod = plays.getLast();
    List<PlayedTrack> earlier =
        all.stream()
            .filter(play -> play.getPlayedAt().isBefore(firstInPeriod.getPlayedAt()))
            .toList();
    if (earlier.isEmpty()) {
      return null;
    }

    Set<String> known =
        earlier.stream().map(PlayedTrack::getArtistName).collect(Collectors.toSet());
    return artists.stream().filter(artist -> !known.contains(artist)).count();
  }

  private static <K> Map<K, List<PlayedTrack>> groupBy(
      List<PlayedTrack> plays, Function<PlayedTrack, K> key) {
    return plays.stream()
        .collect(Collectors.groupingBy(key, TreeMap::new, Collectors.toList()));
  }

  private static <K> Map.Entry<K, List<PlayedTrack>> largest(Map<K, List<PlayedTrack>> groups) {
    return groups.entrySet().stream()
        .max(Comparator.comparingLong(entry -> sumMs(entry.getValue())))
        .orElseThrow();
  }
}
