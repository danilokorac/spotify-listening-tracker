package com.spotifytracker.backend.common.error;

import com.spotifytracker.backend.session.NotSignedInException;
import com.spotifytracker.backend.spotify.account.service.SpotifyReconnectRequiredException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.RestClientException;

@Slf4j
@RestControllerAdvice
public class ApiExceptionHandler {

  @ExceptionHandler(ResourceNotFoundException.class)
  public ProblemDetail handleNotFound(ResourceNotFoundException exception) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, exception.getMessage());
  }

  @ExceptionHandler(NotSignedInException.class)
  public ProblemDetail handleNotSignedIn(NotSignedInException exception) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, exception.getMessage());
  }

  @ExceptionHandler(SpotifyReconnectRequiredException.class)
  public ProblemDetail handleReconnectRequired(SpotifyReconnectRequiredException exception) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, exception.getMessage());
  }

  @ExceptionHandler(RestClientException.class)
  public ProblemDetail handleSpotifyFailure(RestClientException exception) {
    log.warn("Spotify API request failed: {}", exception.getMessage());
    return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_GATEWAY, "Spotify API request failed");
  }
}
