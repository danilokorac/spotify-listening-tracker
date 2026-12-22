package com.spotifytracker.backend.spotify.account.controller;

import com.spotifytracker.backend.session.CurrentAccount;
import com.spotifytracker.backend.spotify.account.dto.SpotifyAccountDto;
import com.spotifytracker.backend.spotify.account.service.SpotifyAccountService;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/spotify/account")
@RequiredArgsConstructor
public class SpotifyAccountController {

  private final SpotifyAccountService spotifyAccountService;

  @GetMapping
  public SpotifyAccountDto getAccount(@CurrentAccount UUID accountUuid) {
    return spotifyAccountService.getAccount(accountUuid);
  }

  @DeleteMapping("/disconnect")
  public void disconnect(@CurrentAccount UUID accountUuid) {
    spotifyAccountService.disconnect(accountUuid);
  }
}
