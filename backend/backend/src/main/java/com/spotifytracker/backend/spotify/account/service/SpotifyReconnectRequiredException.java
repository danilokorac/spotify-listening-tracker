package com.spotifytracker.backend.spotify.account.service;

/** The stored Spotify authorization is missing or expired; only the user can renew it. */
public class SpotifyReconnectRequiredException extends RuntimeException {

  public SpotifyReconnectRequiredException() {
    super("Spotify access has expired, reconnect the account");
  }
}
