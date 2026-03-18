package com.spotifytracker.backend.spotify.stats.service;

import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;
import com.spotifytracker.backend.spotify.stats.dto.StatsOverviewDto;
import com.spotifytracker.backend.spotify.stats.dto.TimelineGroupBy;
import com.spotifytracker.backend.spotify.stats.dto.TimelinePointDto;
import com.spotifytracker.backend.spotify.stats.dto.TopArtistDto;
import com.spotifytracker.backend.spotify.stats.dto.TopTrackDto;

import java.time.LocalDate;
import java.time.temporal.WeekFields;
import java.util.Comparator;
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

    public StatsOverviewDto getOverview(UUID accountUuid) {

        List<PlayedTrack> tracks =
                playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

        long totalPlays = tracks.size();

        long totalMs = tracks.stream()
                .mapToLong(PlayedTrack::getDurationMs)
                .sum();

        long totalMinutes = totalMs / 1000 / 60;
        double totalHours = totalMs / 1000.0 / 60 / 60;
        double totalDays = totalMs / 1000.0 / 60 / 60 / 24;

        return new StatsOverviewDto(
                totalMinutes,
                totalHours,
                totalDays,
                totalPlays
        );
    }

     public List<TopTrackDto> getTopTracks(UUID accountUuid, int limit) {
        List<PlayedTrack> tracks =
                playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

        Map<String, List<PlayedTrack>> groupedByTrack = tracks.stream()
                .collect(Collectors.groupingBy(PlayedTrack::getSpotifyTrackId));

        return groupedByTrack.values().stream()
                .map(trackGroup -> {
                    PlayedTrack first = trackGroup.getFirst();
                    long playCount = trackGroup.size();
                    long totalMinutes = trackGroup.stream()
                            .mapToLong(PlayedTrack::getDurationMs)
                            .sum() / 1000 / 60;

                    return new TopTrackDto(
                            first.getSpotifyTrackId(),
                            first.getTrackName(),
                            first.getArtistName(),
                            playCount,
                            totalMinutes
                    );
                })
                .sorted(Comparator
                        .comparingLong(TopTrackDto::playCount).reversed()
                        .thenComparingLong(TopTrackDto::totalMinutes).reversed()
                        .thenComparing(TopTrackDto::trackName))
                .limit(limit)
                .toList();
    }

    public List<TopArtistDto> getTopArtists(UUID accountUuid, int limit) {
        List<PlayedTrack> tracks =
                playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

        Map<String, List<PlayedTrack>> groupedByArtist = tracks.stream()
                .collect(Collectors.groupingBy(PlayedTrack::getArtistName));

        return groupedByArtist.entrySet().stream()
                .map(entry -> {
                    String artistName = entry.getKey();
                    List<PlayedTrack> artistTracks = entry.getValue();

                    long playCount = artistTracks.size();
                    long totalMinutes = artistTracks.stream()
                            .mapToLong(PlayedTrack::getDurationMs)
                            .sum() / 1000 / 60;

                    return new TopArtistDto(
                            artistName,
                            playCount,
                            totalMinutes
                    );
                })
                .sorted(Comparator
                        .comparingLong(TopArtistDto::playCount).reversed()
                        .thenComparingLong(TopArtistDto::totalMinutes).reversed()
                        .thenComparing(TopArtistDto::artistName))
                .limit(limit)
                .toList();
    }

     public List<TimelinePointDto> getTimeline(UUID accountUuid, TimelineGroupBy groupBy) {
        List<PlayedTrack> tracks =
                playedTrackRepository.findAllBySpotifyAccountUuidOrderByPlayedAtDesc(accountUuid);

        Map<String, List<PlayedTrack>> grouped = tracks.stream()
                .collect(Collectors.groupingBy(track -> buildTimelineLabel(track.getPlayedAt().toLocalDate(), groupBy)));

        return grouped.entrySet().stream()
                .map(entry -> {
                    String label = entry.getKey();
                    List<PlayedTrack> groupedTracks = entry.getValue();

                    long totalPlays = groupedTracks.size();
                    long totalMinutes = groupedTracks.stream()
                            .mapToLong(PlayedTrack::getDurationMs)
                            .sum() / 1000 / 60;

                    return new TimelinePointDto(label, totalMinutes, totalPlays);
                })
                .sorted(Comparator.comparing(TimelinePointDto::label))
                .toList();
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
}