package com.spotifytracker.backend.spotify.stats.controller;

import com.spotifytracker.backend.session.CurrentAccount;
import com.spotifytracker.backend.spotify.stats.dto.WrappedDto;
import com.spotifytracker.backend.spotify.stats.service.WrappedService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/spotify/wrapped")
@RequiredArgsConstructor
public class WrappedController {

  private final WrappedService wrappedService;

  @GetMapping("/months")
  public List<String> getMonths(@CurrentAccount UUID accountUuid) {
    return wrappedService.getMonths(accountUuid).stream().map(YearMonth::toString).toList();
  }

  @GetMapping
  public WrappedDto getWrapped(
      @CurrentAccount UUID accountUuid,
      @RequestParam int year,
      @RequestParam(required = false) @Min(1) @Max(12) Integer month) {
    return wrappedService.getWrapped(accountUuid, year, month);
  }
}
