package com.spotifytracker.backend.spotify.auth.service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

@Service
public class SpotifyOAuthStateService {

  private final Map<String, LocalDateTime> validStates = new ConcurrentHashMap<>();

  public String createState() {
    String state = UUID.randomUUID().toString();
    validStates.put(state, LocalDateTime.now().plusMinutes(10));
    return state;
  }

  public boolean consumeValidState(String state) {
    LocalDateTime expiresAt = validStates.remove(state);
    return expiresAt != null && expiresAt.isAfter(LocalDateTime.now());
  }
}
