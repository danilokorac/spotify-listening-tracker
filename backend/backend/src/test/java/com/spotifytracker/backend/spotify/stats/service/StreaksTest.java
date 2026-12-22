package com.spotifytracker.backend.spotify.stats.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.Set;
import org.junit.jupiter.api.Test;

class StreaksTest {

  private static final LocalDate TODAY = LocalDate.of(2026, 1, 2);

  @Test
  void longestStreakCrossesTheYearBoundary() {
    assertThat(
            Streaks.longest(
                Set.of(TODAY, TODAY.minusDays(1), TODAY.minusDays(2), TODAY.minusDays(9))))
        .isEqualTo(3);
  }

  @Test
  void currentStreakSurvivesUntilTheEndOfToday() {
    assertThat(Streaks.current(Set.of(TODAY.minusDays(1), TODAY.minusDays(2)), TODAY)).isEqualTo(2);
    assertThat(Streaks.current(Set.of(TODAY, TODAY.minusDays(1)), TODAY)).isEqualTo(2);
    assertThat(Streaks.current(Set.of(TODAY.minusDays(2)), TODAY)).isZero();
  }

  @Test
  void noDaysMeansNoStreak() {
    assertThat(Streaks.longest(Set.of())).isZero();
    assertThat(Streaks.current(Set.of(), TODAY)).isZero();
  }
}
