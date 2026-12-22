package com.spotifytracker.backend.spotify.stats.dto;

public record TopArtistDto(
    String artistName, String imageUrl, long playCount, long totalMinutes) {}
