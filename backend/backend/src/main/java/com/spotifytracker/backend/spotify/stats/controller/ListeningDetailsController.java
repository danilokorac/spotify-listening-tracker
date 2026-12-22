package com.spotifytracker.backend.spotify.stats.controller;

import com.spotifytracker.backend.session.CurrentAccount;
import com.spotifytracker.backend.spotify.stats.dto.ArtistDetailsDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsPeriod;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TrackDetailsDto;
import com.spotifytracker.backend.spotify.stats.service.ListeningDetailsService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/spotify/stats")
@RequiredArgsConstructor
public class ListeningDetailsController {

  private final ListeningDetailsService detailsService;

  @GetMapping("/artists/{artistId}")
  public ArtistDetailsDto getArtist(
      @CurrentAccount UUID accountUuid,
      @PathVariable String artistId,
      @RequestParam(defaultValue = "ALL_TIME") StatsPeriod period,
      @RequestParam(defaultValue = "WEEK") TimelineGroupBy groupBy) {
    return detailsService.getArtist(accountUuid, artistId, period, groupBy);
  }

  @GetMapping("/tracks/{trackId}")
  public TrackDetailsDto getTrack(
      @CurrentAccount UUID accountUuid,
      @PathVariable String trackId,
      @RequestParam(defaultValue = "ALL_TIME") StatsPeriod period,
      @RequestParam(defaultValue = "WEEK") TimelineGroupBy groupBy) {
    return detailsService.getTrack(accountUuid, trackId, period, groupBy);
  }
}
