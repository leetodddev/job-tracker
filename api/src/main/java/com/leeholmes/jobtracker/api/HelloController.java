package com.leeholmes.jobtracker.api;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController // tells Spring, "this class answers web requests and sends back data."
public class HelloController {

  @GetMapping("/api/hello") // When somebody visits this url , this method runs
  public Map<String, String> hello() {
    return Map.of("message", "Hello from Job Tracker"); // is what gets sent back, and Spring turns it into JSON
  }

}
