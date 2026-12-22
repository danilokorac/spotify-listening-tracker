package com.spotifytracker.backend.spotify.stats.service;

import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.sumMs;
import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.toMinutes;

import com.spotifytracker.backend.common.error.ResourceNotFoundException;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.stats.dto.ArtistDetailsDto;
import com.spotifytracker.backend.spotify.stats.dto.ListeningTotalsDto;
import com.spotifytracker.backend.spotify.stats.dto.StatsPeriod;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelineResponseDto;
import com.spotifytracker.backend.spotify.stats.dto.TrackDetailsDto;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/** Everything about one artist or one track. */
@Service
@RequiredArgsConstructor
public class ListeningDetailsService {

  private static final int TOP_TRACKS = 10;

  private final ListeningHistory history;
  private final TimelineCalculator timelineCalculator;
  private final TopListCalculator topListCalculator;

  public ArtistDetailsDto getArtist(
      UUID accountUuid, String artistId, StatsPeriod period, TimelineGroupBy groupBy) {
    List<PlayedTrack> all = history.findAll(accountUuid);

    // Older plays were saved without an artist id, so match by name like the top list does.
    String artistName =
        all.stream()
            .filter(play -> artistId.equals(play.getSpotifyArtistId()))
            .map(PlayedTrack::getArtistName)
            .findFirst()
            .orElseThrow(() -> new ResourceNotFoundException("Artist was never played"));

    Selection selection = select(accountUuid, all, period, PlayedTrack::getArtistName, artistName);

    return new ArtistDetailsDto(
        artistId,
        artistName,
        topListCalculator.artistImage(artistId),
        selection.totals(),
        selection.plays().stream().map(PlayedTrack::getSpotifyTrackId).distinct().count(),
        topListCalculator.topTracks(selection.plays(), TOP_TRACKS),
        timeline(selection, period, groupBy));
  }

  public TrackDetailsDto getTrack(
      UUID accountUuid, String trackId, StatsPeriod period, TimelineGroupBy groupBy) {
    List<PlayedTrack> all = history.findAll(accountUuid);
    PlayedTrack track =
        all.stream()
            .filter(play -> trackId.equals(play.getSpotifyTrackId()))
            .findFirst()
            .orElseThrow(() -> new ResourceNotFoundException("Track was never played"));

    Selection selection = select(accountUuid, all, period, PlayedTrack::getSpotifyTrackId, trackId);

    String artistId =
        all.stream()
            .filter(play -> play.getArtistName().equals(track.getArtistName()))
            .map(PlayedTrack::getSpotifyArtistId)
            .filter(Objects::nonNull)
            .findFirst()
            .orElse(null);

    return new TrackDetailsDto(
        trackId,
        track.getTrackName(),
        artistId,
        track.getArtistName(),
        track.getAlbumName(),
        track.getAlbumImageUrl(),
        track.getDurationMs(),
        selection.totals(),
        timeline(selection, period, groupBy));
  }

  private Selection select(
      UUID accountUuid,
      List<PlayedTrack> all,
      StatsPeriod period,
      Function<PlayedTrack, String> key,
      String value) {
    List<PlayedTrack> allPlays =
        all.stream().filter(play -> value.equals(key.apply(play))).toList();
    Map<String, List<PlayedTrack>> groups =
        history.findTracks(accountUuid, period).stream().collect(Collectors.groupingBy(key));
    List<PlayedTrack> plays = groups.getOrDefault(value, List.of());

    Long rank =
        plays.isEmpty()
            ? null
            : 1 + groups.values().stream().filter(group -> group.size() > plays.size()).count();

    return new Selection(
        plays,
        new ListeningTotalsDto(
            plays.size(),
            toMinutes(sumMs(plays)),
            rank,
            allPlays.getLast().getPlayedAt(),
            allPlays.getFirst().getPlayedAt()));
  }

  private TimelineResponseDto timeline(
      Selection selection, StatsPeriod period, TimelineGroupBy groupBy) {
    return timelineCalculator.calculate(
        selection.plays(),
        history.startDate(period, selection.totals().firstPlayedAt()),
        groupBy);
  }

  private record Selection(List<PlayedTrack> plays, ListeningTotalsDto totals) {}
}
