package com.spotifytracker.backend.spotify.stats.controller;

import com.spotifytracker.backend.spotify.stats.dto.ListeningByHourResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsOverviewDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelineResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.TopArtistDto;
import com.spotifytracker.backend.spotify.stats.dto.TopGenreDto;
import com.spotifytracker.backend.spotify.stats.dto.TopTrackDto;
import com.spotifytracker.backend.spotify.stats.service.SpotifyStatsService;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/spotify/stats")
@RequiredArgsConstructor
public class SpotifyStatsController {

  private final SpotifyStatsService statsService;

  @GetMapping("/overview")
  public StatsOverviewDto getOverview(@RequestParam UUID accountUuid) {
    return statsService.getOverview(accountUuid);
  }

  @GetMapping("/top-tracks")
  public List<TopTrackDto> getTopTracks(
      @RequestParam UUID accountUuid, @RequestParam(defaultValue = "10") int limit) {
    return statsService.getTopTracks(accountUuid, limit);
  }

  @GetMapping("/top-artists")
  public List<TopArtistDto> getTopArtists(
      @RequestParam UUID accountUuid, @RequestParam(defaultValue = "10") int limit) {
    return statsService.getTopArtists(accountUuid, limit);
  }

  @GetMapping("/timeline")
  public TimelineResponseDto getTimeline(
      @RequestParam UUID accountUuid, @RequestParam(defaultValue = "DAY") TimelineGroupBy groupBy) {
    return statsService.getTimeline(accountUuid, groupBy);
  }

  // Genre support is currently experimental because Spotify artist genre metadata
  // is deprecated/unreliable for many artists in the Web API.
  @GetMapping("/top-genres")
  public List<TopGenreDto> getTopGenres(
      @RequestParam UUID accountUuid, @RequestParam(defaultValue = "10") int limit) {
    return statsService.getTopGenres(accountUuid, limit);
  }

  @GetMapping("/listening-by-hour")
  public ListeningByHourResponseDto getListeningByHour(@RequestParam UUID accountUuid) {
    return statsService.getListeningByHour(accountUuid);
  }
}
