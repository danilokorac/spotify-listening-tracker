package com.spotifytracker.backend.spotify.stats.service;

import java.time.LocalDate;
import java.util.Collection;
import java.util.TreeSet;

/** Runs of consecutive days with music. */
final class Streaks {

  private Streaks() {}

  static int longest(Collection<LocalDate> days) {
    int longest = 0;
    int current = 0;
    LocalDate previous = null;

    for (LocalDate day : new TreeSet<>(days)) {
      current = previous != null && previous.plusDays(1).equals(day) ? current + 1 : 1;
      longest = Math.max(longest, current);
      previous = day;
    }
    return longest;
  }

  /** Today does not break the streak until it is over. */
  static int current(Collection<LocalDate> days, LocalDate today) {
    LocalDate day = days.contains(today) ? today : today.minusDays(1);
    int streak = 0;
    while (days.contains(day)) {
      streak++;
      day = day.minusDays(1);
    }
    return streak;
  }
}
