package com.spotifytracker.backend.spotify.stats.dto;

public enum StatsPeriod {
  LAST_7_DAYS(7),
  LAST_30_DAYS(30),
  ALL_TIME(null);

  private final Integer days;

  StatsPeriod(Integer days) {
    this.days = days;
  }

  /** Number of days including today, or null for the full history. */
  public Integer days() {
    return days;
  }
}
