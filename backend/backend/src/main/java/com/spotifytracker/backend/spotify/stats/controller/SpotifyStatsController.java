package com.spotifytracker.backend.spotify.stats.controller;

import com.spotifytracker.backend.session.CurrentAccount;
import com.spotifytracker.backend.spotify.stats.dto.CalendarDto;
import com.spotifytracker.backend.spotify.stats.dto.ListeningByHourResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.RecentPlayDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsOverviewDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsPeriod;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelineResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.TopArtistDto;
import com.spotifytracker.backend.spotify.stats.dto.TopGenreDto;
import com.spotifytracker.backend.spotify.stats.dto.TopTrackDto;
import com.spotifytracker.backend.spotify.stats.service.CalendarService;
import com.spotifytracker.backend.spotify.stats.service.SpotifyStatsService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/spotify/stats")
@RequiredArgsConstructor
public class SpotifyStatsController {

  private final SpotifyStatsService statsService;
  private final CalendarService calendarService;

  @GetMapping("/overview")
  public StatsOverviewDto getOverview(
      @CurrentAccount UUID accountUuid,
      @RequestParam(defaultValue = "ALL_TIME") StatsPeriod period) {
    return statsService.getOverview(accountUuid, period);
  }

  @GetMapping("/top-tracks")
  public List<TopTrackDto> getTopTracks(
      @CurrentAccount UUID accountUuid,
      @RequestParam(defaultValue = "ALL_TIME") StatsPeriod period,
      @RequestParam(defaultValue = "10") @Min(1) @Max(200) int limit) {
    return statsService.getTopTracks(accountUuid, period, limit);
  }

  @GetMapping("/top-artists")
  public List<TopArtistDto> getTopArtists(
      @CurrentAccount UUID accountUuid,
      @RequestParam(defaultValue = "ALL_TIME") StatsPeriod period,
      @RequestParam(defaultValue = "10") @Min(1) @Max(200) int limit) {
    return statsService.getTopArtists(accountUuid, period, limit);
  }

  @GetMapping("/recent")
  public List<RecentPlayDto> getRecentPlays(
      @CurrentAccount UUID accountUuid,
      @RequestParam(defaultValue = "20") @Min(1) @Max(50) int limit) {
    return statsService.getRecentPlays(accountUuid, limit);
  }

  @GetMapping("/timeline")
  public TimelineResponseDto getTimeline(
      @CurrentAccount UUID accountUuid,
      @RequestParam(defaultValue = "ALL_TIME") StatsPeriod period,
      @RequestParam(defaultValue = "DAY") TimelineGroupBy groupBy) {
    return statsService.getTimeline(accountUuid, period, groupBy);
  }

  // Genre support is currently experimental because Spotify artist genre metadata
  // is deprecated/unreliable for many artists in the Web API.
  @GetMapping("/top-genres")
  public List<TopGenreDto> getTopGenres(
      @CurrentAccount UUID accountUuid, @RequestParam(defaultValue = "10") @Min(1) @Max(200) int limit) {
    return statsService.getTopGenres(accountUuid, limit);
  }

  @GetMapping("/listening-by-hour")
  public ListeningByHourResponseDto getListeningByHour(
      @CurrentAccount UUID accountUuid,
      @RequestParam(defaultValue = "ALL_TIME") StatsPeriod period) {
    return statsService.getListeningByHour(accountUuid, period);
  }

  @GetMapping("/calendar")
  public CalendarDto getCalendar(
      @CurrentAccount UUID accountUuid, @RequestParam(required = false) Integer year) {
    return calendarService.getCalendar(accountUuid, year);
  }
}
