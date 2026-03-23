package com.spotifytracker.backend.spotify.auth.controller;

import com.spotifytracker.backend.spotify.auth.config.AppProperties;
import com.spotifytracker.backend.spotify.auth.dto.SpotifyAuthResultDto;
import com.spotifytracker.backend.spotify.auth.service.SpotifyAuthService;
import com.spotifytracker.backend.spotify.auth.service.SpotifyOAuthStateService;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/spotify/auth")
@RequiredArgsConstructor
public class SpotifyAuthController {

  private final SpotifyAuthService spotifyAuthService;
  private final SpotifyOAuthStateService spotifyOAuthStateService;
  private final AppProperties appProperties;

  @GetMapping("/login")
  public void login(HttpServletResponse response) throws IOException {
    String state = spotifyOAuthStateService.createState();
    String authorizationUrl = spotifyAuthService.buildAuthorizationUrl(state);
    response.sendRedirect(authorizationUrl);
  }

  @GetMapping("/callback")
  public void callback(
      @RequestParam(required = false) String code,
      @RequestParam(required = false) String state,
      @RequestParam(required = false) String error,
      HttpServletResponse response)
      throws IOException {

    if (error != null && !error.isBlank()) {
      response.sendRedirect(
          appProperties.getFrontendUrl() + "/connect/error?message=" + encode(error));
      return;
    }

    if (code == null || code.isBlank() || state == null || state.isBlank()) {
      response.sendError(HttpStatus.BAD_REQUEST.value(), "Missing code or state");
      return;
    }

    boolean validState = spotifyOAuthStateService.consumeValidState(state);
    if (!validState) {
      response.sendError(HttpStatus.BAD_REQUEST.value(), "Invalid OAuth state");
      return;
    }

    SpotifyAuthResultDto result = spotifyAuthService.authenticate(code);

    String redirectUrl =
        appProperties.getFrontendUrl()
            + "/connect/success?accountUuid="
            + result.accountUuid()
            + "&displayName="
            + encode(result.displayName());

    response.sendRedirect(redirectUrl);
  }

  private String encode(String value) {
    return URLEncoder.encode(value, StandardCharsets.UTF_8);
  }
}
