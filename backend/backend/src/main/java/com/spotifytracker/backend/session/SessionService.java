package com.spotifytracker.backend.session;

import com.spotifytracker.backend.spotify.account.repository.SpotifyAccountRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SessionService {

  public static final Duration SESSION_LIFETIME = Duration.ofDays(90);

  private static final Duration LOGIN_CODE_LIFETIME = Duration.ofMinutes(2);

  private final AppSessionRepository sessionRepository;
  private final SpotifyAccountRepository accountRepository;
  private final Clock clock;
  private final SecureRandom random = new SecureRandom();
  private final Map<String, PendingLogin> pendingLogins = new ConcurrentHashMap<>();

  /**
   * Creates a single-use code for the redirect back to the frontend. Spotify returns the user to a
   * different host name than the frontend calls, so the callback cannot set the cookie itself.
   */
  public String createLoginCode(UUID accountUuid) {
    LocalDateTime now = LocalDateTime.now(clock);
    pendingLogins.values().removeIf(login -> login.expiresAt().isBefore(now));

    String code = randomToken();
    pendingLogins.put(code, new PendingLogin(accountUuid, now.plus(LOGIN_CODE_LIFETIME)));
    return code;
  }

  /** Returns the session token, or empty when the code is unknown, used or expired. */
  @Transactional
  public Optional<String> startSession(String loginCode) {
    LocalDateTime now = LocalDateTime.now(clock);
    PendingLogin login = pendingLogins.remove(loginCode);
    if (login == null || login.expiresAt().isBefore(now)) {
      return Optional.empty();
    }

    sessionRepository.deleteByExpiresAtBefore(now);

    String token = randomToken();
    AppSession session = new AppSession();
    session.setTokenHash(hash(token));
    session.setSpotifyAccount(accountRepository.getReferenceById(login.accountUuid()));
    session.setExpiresAt(now.plus(SESSION_LIFETIME));
    sessionRepository.save(session);
    return Optional.of(token);
  }

  public Optional<UUID> findAccountUuid(String token) {
    return sessionRepository.findAccountUuid(hash(token), LocalDateTime.now(clock));
  }

  @Transactional
  public void endSession(String token) {
    sessionRepository.deleteByTokenHash(hash(token));
  }

  @Transactional
  public void endAllSessions(UUID accountUuid) {
    sessionRepository.deleteBySpotifyAccountUuid(accountUuid);
  }

  private String randomToken() {
    byte[] bytes = new byte[32];
    random.nextBytes(bytes);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  }

  private static String hash(String token) {
    try {
      byte[] digest =
          MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(digest);
    } catch (NoSuchAlgorithmException exception) {
      throw new IllegalStateException(exception);
    }
  }

  private record PendingLogin(UUID accountUuid, LocalDateTime expiresAt) {}
}
