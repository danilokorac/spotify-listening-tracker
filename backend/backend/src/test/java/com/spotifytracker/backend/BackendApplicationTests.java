package com.spotifytracker.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "app.sync.enabled=false")
class BackendApplicationTests {

  @Test
  void contextLoads() {}
}
