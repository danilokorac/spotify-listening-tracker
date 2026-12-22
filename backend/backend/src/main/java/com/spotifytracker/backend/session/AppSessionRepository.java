package com.spotifytracker.backend.session;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AppSessionRepository extends JpaRepository<AppSession, UUID> {

  @Query(
      """
      select s.spotifyAccount.uuid from AppSession s
      where s.tokenHash = :tokenHash and s.expiresAt > :now
      """)
  Optional<UUID> findAccountUuid(String tokenHash, LocalDateTime now);

  void deleteByTokenHash(String tokenHash);

  void deleteBySpotifyAccountUuid(UUID accountUuid);

  void deleteByExpiresAtBefore(LocalDateTime now);
}
