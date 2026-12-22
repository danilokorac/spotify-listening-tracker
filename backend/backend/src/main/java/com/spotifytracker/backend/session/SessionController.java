package com.spotifytracker.backend.session;

import com.spotifytracker.backend.spotify.auth.config.AppProperties;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/session")
@RequiredArgsConstructor
public class SessionController {

  static final String COOKIE_NAME = "listening_session";

  private final SessionService sessionService;
  private final AppProperties appProperties;

  @PostMapping
  public ResponseEntity<Void> signIn(@Valid @RequestBody SignInRequest request) {
    String token =
        sessionService.startSession(request.code()).orElseThrow(NotSignedInException::new);
    return withCookie(token, SessionService.SESSION_LIFETIME);
  }

  @DeleteMapping
  public ResponseEntity<Void> signOut(
      @CookieValue(name = COOKIE_NAME, required = false) String token) {
    if (token != null) {
      sessionService.endSession(token);
    }
    return withCookie("", Duration.ZERO);
  }

  private ResponseEntity<Void> withCookie(String value, Duration maxAge) {
    ResponseCookie cookie =
        ResponseCookie.from(COOKIE_NAME, value)
            .httpOnly(true)
            .secure(appProperties.isSecureCookies())
            .sameSite("Lax")
            .path("/")
            .maxAge(maxAge)
            .build();
    return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie.toString()).build();
  }

  record SignInRequest(@NotBlank String code) {}
}
