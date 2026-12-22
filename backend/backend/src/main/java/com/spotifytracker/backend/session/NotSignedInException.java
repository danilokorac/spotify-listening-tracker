package com.spotifytracker.backend.session;

public class NotSignedInException extends RuntimeException {

  public NotSignedInException() {
    super("Sign in with Spotify first");
  }
}
