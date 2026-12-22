package com.spotifytracker.backend.spotify.stats.dto;

import java.util.List;

public record ArtistDetailsDto(
    String spotifyArtistId,
    String artistName,
    String imageUrl,
    ListeningTotalsDto totals,
    long uniqueTracks,
    List<TopTrackDto> topTracks,
    TimelineResponseDto timeline) {}
