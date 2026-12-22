package com.spotifytracker.backend.spotify.stats.service;

import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.sumMs;
import static com.spotifytracker.backend.spotify.stats.service.ListeningHistory.toMinutes;

import com.spotifytracker.backend.spotify.artist.entity.SpotifyArtistMetadata;
import com.spotifytracker.backend.spotify.artist.repository.SpotifyArtistMetadataRepository;
import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.stats.dto.TopArtistDto;
import com.spotifytracker.backend.spotify.stats.dto.TopTrackDto;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** Most played tracks and artists of any set of plays. */
@Component
@RequiredArgsConstructor
public class TopListCalculator {

  private final SpotifyArtistMetadataRepository artistMetadataRepository;

  public List<TopTrackDto> topTracks(List<PlayedTrack> tracks, int limit) {
    Map<String, List<PlayedTrack>> groupedByTrack =
        tracks.stream()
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

  public List<TopArtistDto> topArtists(List<PlayedTrack> tracks, int limit) {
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
                        artistIds.get(entry.getKey()),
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

    Map<String, String> imagesById = findArtistImages(topArtists);

    return topArtists.stream()
        .map(
            artist ->
                new TopArtistDto(
                    artist.spotifyArtistId(),
                    artist.artistName(),
                    imagesById.get(artist.spotifyArtistId()),
                    artist.playCount(),
                    artist.totalMinutes()))
        .toList();
  }

  public String artistImage(String artistId) {
    return artistMetadataRepository
        .findBySpotifyArtistId(artistId)
        .map(SpotifyArtistMetadata::getImageUrl)
        .orElse(null);
  }

  private Map<String, String> findArtistImages(List<TopArtistDto> artists) {
    List<String> artistIds =
        artists.stream().map(TopArtistDto::spotifyArtistId).filter(Objects::nonNull).toList();

    return artistMetadataRepository.findAllBySpotifyArtistIdIn(artistIds).stream()
        .filter(metadata -> metadata.getImageUrl() != null && !metadata.getImageUrl().isBlank())
        .collect(
            Collectors.toMap(
                SpotifyArtistMetadata::getSpotifyArtistId, SpotifyArtistMetadata::getImageUrl));
  }
}
