// package com.spotifytracker.backend.common;

// import com.spotifytracker.backend.spotify.account.entity.SpotifyAccount;
// import com.spotifytracker.backend.spotify.account.repository.SpotifyAccountRepository;
// import com.spotifytracker.backend.spotify.playback.entity.PlayedTrack;
// import com.spotifytracker.backend.spotify.playback.repository.PlayedTrackRepository;

// import java.time.LocalDateTime;
// import lombok.RequiredArgsConstructor;
// import org.springframework.boot.CommandLineRunner;
// import org.springframework.stereotype.Component;

// @Component
// @RequiredArgsConstructor
// public class DataInitializer implements CommandLineRunner {

//     private final SpotifyAccountRepository accountRepository;
//     private final PlayedTrackRepository trackRepository;

//     @Override
//     public void run(String... args) {

//         if (accountRepository.count() > 0) {
//             return;
//         }

//         SpotifyAccount account = new SpotifyAccount();
//         account.setSpotifyUserId("demo_user");
//         account.setDisplayName("Demo User");

//         account = accountRepository.save(account);

//         for (int i = 0; i < 20; i++) {
//             PlayedTrack track = new PlayedTrack();
//             track.setSpotifyAccount(account);
//             track.setSpotifyTrackId("track_" + (i % 5));
//             track.setTrackName("Track " + (i % 5));
//             track.setArtistName("Artist " + (i % 3));
//             track.setDurationMs(180000L);
//             track.setPlayedAt(LocalDateTime.now().minusDays(i));

//             trackRepository.save(track);
//         }

//         System.out.println("Demo data initialized. Account UUID: " + account.getUuid());
//     }
// }
