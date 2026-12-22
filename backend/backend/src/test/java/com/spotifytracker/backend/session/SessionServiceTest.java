package com.spotifytracker.backend.session;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.spotifytracker.backend.spotify.account.repository.SpotifyAccountRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class SessionServiceTest {

  private static final Instant NOW = Instant.parse("2026-01-14T12:00:00Z");

  private final AppSessionRepository sessions = mock(AppSessionRepository.class);
  private final Clock clock = mock(Clock.class);
  private final SessionService service =
      new SessionService(sessions, mock(SpotifyAccountRepository.class), clock);

  SessionServiceTest() {
    when(clock.getZone()).thenReturn(ZoneOffset.UTC);
    when(clock.instant()).thenReturn(NOW);
  }

  @Test
  void loginCodeWorksOnlyOnce() {
    String code = service.createLoginCode(UUID.randomUUID());

    assertThat(service.startSession(code)).isPresent();
    assertThat(service.startSession(code)).isEmpty();
  }

  @Test
  void loginCodeExpires() {
    String code = service.createLoginCode(UUID.randomUUID());
    when(clock.instant()).thenReturn(NOW.plus(Duration.ofMinutes(3)));

    assertThat(service.startSession(code)).isEmpty();
  }

  @Test
  void onlyTheTokenHashIsStored() {
    String token = service.startSession(service.createLoginCode(UUID.randomUUID())).orElseThrow();

    ArgumentCaptor<AppSession> saved = ArgumentCaptor.forClass(AppSession.class);
    verify(sessions).save(saved.capture());
    assertThat(saved.getValue().getTokenHash()).hasSize(64).doesNotContain(token);

    when(sessions.findAccountUuid(any(), any())).thenReturn(java.util.Optional.empty());
    service.findAccountUuid(token);
    ArgumentCaptor<String> lookedUp = ArgumentCaptor.forClass(String.class);
    verify(sessions).findAccountUuid(lookedUp.capture(), any());
    assertThat(lookedUp.getValue()).isEqualTo(saved.getValue().getTokenHash());
  }
}
