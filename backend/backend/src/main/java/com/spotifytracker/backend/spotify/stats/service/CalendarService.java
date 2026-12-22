package com.spotifytracker.backend.spotify.stats.service;

import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.sumMs;
import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.toMinutes;

import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.stats.dto.CalendarDayDto;
import com.spotifytracker.backend.spotify.stats.dto.CalendarDto;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CalendarService {

  private final ListeningHistory history;

  /** Without a year, returns the current one. */
  public CalendarDto getCalendar(UUID accountUuid, Integer requestedYear) {
    int currentYear = history.today().getYear();
    int year = requestedYear != null ? requestedYear : currentYear;

    Map<LocalDate, List<PlayedTrack>> playsByDay =
        history.findAll(accountUuid).stream()
            .collect(
                Collectors.groupingBy(
                    play -> play.getPlayedAt().toLocalDate(), TreeMap::new, Collectors.toList()));

    int firstYear =
        playsByDay.keySet().stream().findFirst().map(LocalDate::getYear).orElse(currentYear);

    List<CalendarDayDto> days =
        playsByDay.entrySet().stream()
            .filter(entry -> entry.getKey().getYear() == year)
            .map(
                entry ->
                    new CalendarDayDto(
                        entry.getKey(),
                        toMinutes(sumMs(entry.getValue())),
                        entry.getValue().size()))
            .toList();

    return new CalendarDto(
        year,
        IntStream.rangeClosed(firstYear, currentYear).boxed().toList(),
        days,
        Streaks.current(playsByDay.keySet(), history.today()),
        Streaks.longest(playsByDay.keySet()));
  }
}
